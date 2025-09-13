defmodule Signaling.Application do
  use Application

  @impl true
  def start(_type, _args) do
    children = [
      {Signaling.Rabbit, System.get_env("RABBITMQ_URL") || "amqp://guest:guest@localhost:5672"},
      {Bandit,
       plug: Signaling.Router,
       scheme: :http,
       port: String.to_integer(System.get_env("PORT") || "4000")}
    ]

    Supervisor.start_link(children, strategy: :one_for_one, name: Signaling.Supervisor)
  end
end
