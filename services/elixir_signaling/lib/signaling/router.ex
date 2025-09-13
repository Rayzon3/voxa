defmodule Signaling.Router do
  import Plug.Conn

  def init(opts), do: opts

  def call(conn, _opts) do
    case {conn.method, conn.path_info} do
      {"GET", ["health"]} ->
        send_resp(conn, 200, "ok")

      {"GET", ["ws", "room", room_id]} ->
        # ✅ Use WebSockAdapter to upgrade to a WS connection
        WebSockAdapter.upgrade(conn, Signaling.WSHandler, %{room_id: room_id}, [])

      _ ->
        send_resp(conn, 404, "not found")
    end
  end
end
