defmodule Signaling.MixProject do
  use Mix.Project

  def project do
    [
      app: :signaling,
      version: "0.1.0",
      elixir: "~> 1.16",
      start_permanent: Mix.env() == :prod,
      deps: deps()
    ]
  end

  def application do
    [
      mod: {Signaling.Application, []},
      extra_applications: [:logger]
    ]
  end

  defp deps do
    [
      {:bandit, "~> 1.5"},
      {:plug, "~> 1.15"},
      {:websock, "~> 0.5"},
      {:websock_adapter, "~> 0.5"},
      {:jason, "~> 1.4"},
      {:amqp, "~> 3.3"}
    ]
  end
end
