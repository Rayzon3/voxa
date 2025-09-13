defmodule ElixirSignalingTest do
  use ExUnit.Case
  doctest ElixirSignaling

  test "greets the world" do
    assert ElixirSignaling.hello() == :world
  end
end
