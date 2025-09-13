defmodule Signaling.Rabbit do
  use GenServer
  require Logger
  alias AMQP.{Connection, Channel, Exchange, Queue, Basic}

  def start_link(url), do: GenServer.start_link(__MODULE__, url, name: __MODULE__)

  def rpc_request(rpc_queue, payload, corr_id),
    do: GenServer.call(__MODULE__, {:rpc_request, rpc_queue, payload, corr_id})

  def init(url) do
    {:ok, conn} = Connection.open(url)
    {:ok, chan} = Channel.open(conn)
    :ok = Exchange.direct(chan, "sfu.ex")
    {:ok, %{conn: conn, chan: chan}}
  end

  def handle_call({:rpc_request, rpc_queue, payload, corr_id}, {pid, _}, state) do
    chan = state.chan
    {:ok, %{queue: reply_q}} = Queue.declare(chan, "", exclusive: true, auto_delete: true)
    Queue.bind(chan, reply_q, "sfu.ex", routing_key: reply_q)

    # subscribe for one response
    {:ok, _} = Basic.consume(chan, reply_q, nil, no_ack: true)

    Basic.publish(chan, "", rpc_queue, Jason.encode!(payload),
      correlation_id: corr_id,
      reply_to: reply_q,
      content_type: "application/json"
    )

    {:noreply, Map.merge(state, %{waiting: {pid, corr_id}})}
  end

  # incoming replies
  def handle_info(
        {:basic_deliver, payload, %{correlation_id: corr_id}},
        %{waiting: {pid, corr_id}} = st
      ) do
    send(pid, {:rpc_reply, corr_id, Jason.decode!(payload)})
    {:noreply, Map.delete(st, :waiting)}
  end

  def handle_info(_m, st), do: {:noreply, st}
end
