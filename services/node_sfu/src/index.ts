import * as mediasoup from "mediasoup";

type Peer = {
  id: string;
  sendTransport?: mediasoup.types.WebRtcTransport;
  recvTransport?: mediasoup.types.WebRtcTransport;
  producer?: mediasoup.types.Producer;
  consumers: Map<string, mediasoup.types.Consumer>;
};

type Room = {
  id: string;
  router: mediasoup.types.Router;
  peers: Map<string, Peer>;
};

const rooms: Map<string, Room> = new Map();

async function getRoom(roomId: string): Promise<Room> {
  let room = rooms.get(roomId);
  if (!room) {
    const worker = await mediasoup.createWorker();
    const router = await worker.createRouter({
      mediaCodecs: [
        {
          kind: "audio",
          mimeType: "audio/opus",
          clockRate: 48000,
          channels: 2,
        },
      ],
    });
    room = { id: roomId, router, peers: new Map() };
    rooms.set(roomId, room);
  }
  return room;
}

async function createTransport(router: mediasoup.types.Router) {
  const transport = await router.createWebRtcTransport({
    listenIps: [
      { ip: "0.0.0.0", announcedIp: process.env.ANNOUNCED_IP || "127.0.0.1" },
    ],
    enableUdp: true,
    enableTcp: true,
  });
  return {
    transport,
    params: {
      id: transport.id,
      iceParameters: transport.iceParameters,
      iceCandidates: transport.iceCandidates,
      dtlsParameters: transport.dtlsParameters,
    },
  };
}

export function createSFU() {
  return {
    handle: async (msg: any) => {
      const action = msg.action;

      if (action === "createSendTransport") {
        const room = await getRoom(msg.roomId);
        const { transport, params } = await createTransport(room.router);
        let peer = room.peers.get(msg.peerId);
        if (!peer) {
          peer = { id: msg.peerId, consumers: new Map() };
          room.peers.set(msg.peerId, peer);
        }
        peer.sendTransport = transport;
        return { ok: true, data: params };
      }

      if (action === "connectSendTransport") {
        const room = await getRoom(msg.roomId);
        const peer = room.peers.get(msg.peerId)!;
        await peer.sendTransport!.connect({
          dtlsParameters: msg.dtlsParameters,
        });
        return { ok: true };
      }

      if (action === "produce") {
        const room = await getRoom(msg.roomId);
        const peer = room.peers.get(msg.peerId)!;
        const producer = await peer.sendTransport!.produce({
          kind: "audio",
          rtpParameters: msg.rtpParameters,
        });
        peer.producer = producer;
        return { ok: true, data: { id: producer.id, peerId: peer.id } };
      }

      if (action === "createRecvTransport") {
        const room = await getRoom(msg.roomId);
        const { transport, params } = await createTransport(room.router);
        let peer = room.peers.get(msg.peerId);
        if (!peer) {
          peer = { id: msg.peerId, consumers: new Map() };
          room.peers.set(msg.peerId, peer);
        }
        peer.recvTransport = transport;
        return { ok: true, data: params };
      }

      if (action === "connectRecvTransport") {
        const room = await getRoom(msg.roomId);
        const peer = room.peers.get(msg.peerId)!;
        await peer.recvTransport!.connect({
          dtlsParameters: msg.dtlsParameters,
        });
        return { ok: true };
      }

      if (action === "consume") {
        const room = await getRoom(msg.roomId);
        const peer = room.peers.get(msg.peerId)!;
        const producerPeer = room.peers.get(msg.producerPeerId)!;
        const consumer = await peer.recvTransport!.consume({
          producerId: producerPeer.producer!.id,
          rtpCapabilities: msg.rtpCapabilities,
          paused: true,
        });
        peer.consumers.set(consumer.id, consumer);
        return {
          ok: true,
          data: {
            id: consumer.id,
            kind: consumer.kind,
            rtpParameters: consumer.rtpParameters,
            producerId: producerPeer.producer!.id,
          },
        };
      }

      if (action === "resume") {
        const room = await getRoom(msg.roomId);
        const peer = room.peers.get(msg.peerId)!;
        const consumer = peer.consumers.get(msg.consumerId)!;
        await consumer.resume();
        return { ok: true };
      }

      if (action === "listProducers") {
        const room = await getRoom(msg.roomId);
        const producers = Array.from(room.peers.values())
          .filter((p) => p.producer)
          .map((p) => ({ peerId: p.id, producerId: p.producer!.id }));
        return { ok: true, data: producers };
      }

      return { error: "unknown action" };
    },
  };
}
