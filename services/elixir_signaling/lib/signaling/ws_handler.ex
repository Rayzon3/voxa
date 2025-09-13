defmodule Signaling.WSHandler do
  @behaviour WebSock
  require Logger

  @impl true
  def init(state) do
    Logger.info("WebSocket init for room #{state.room_id}")
    {:ok, state}
  end

  @impl true
  def handle_in({msg, [opcode: :text]}, state) do
    Logger.info("WS IN #{inspect(msg)} for room #{state.room_id}")

    # ✅ echo back using :push, not :reply
    {:push, {"echo: " <> msg, [opcode: :text]}, state}
  end

  @impl true
  def handle_info(_msg, state), do: {:ok, state}

  @impl true
  def terminate(reason, state) do
    Logger.info("WS terminate #{inspect(reason)} for room #{state.room_id}")
    :ok
  end
end
