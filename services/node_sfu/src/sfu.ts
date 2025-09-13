import * as mediasoup from 'mediasoup';
const room = await getRoom(msg.roomId);
const { transport, params } = await createTransport(room.router);
let peer = room.peers.get(msg.peerId);
if (!peer) { peer = { id: msg.peerId, consumers: new Map() }; room.peers.set(msg.peerId, peer); }
peer.sendTransport = transport;
return { ok: true, data: params };
}


if (action === 'connectSendTransport') {
const room = await getRoom(msg.roomId);
const peer = room.peers.get(msg.peerId)!;
await peer.sendTransport!.connect({ dtlsParameters: msg.dtlsParameters });
return { ok: true };
}


if (action === 'produce') {
const room = await getRoom(msg.roomId);
const peer = room.peers.get(msg.peerId)!;
const producer = await peer.sendTransport!.produce({ kind: 'audio', rtpParameters: msg.rtpParameters });
peer.producer = producer;
return { ok: true, data: { id: producer.id } };
}


if (action === 'createRecvTransport') {
const room = await getRoom(msg.roomId);
const { transport, params } = await createTransport(room.router);
let peer = room.peers.get(msg.peerId);
if (!peer) { peer = { id: msg.peerId, consumers: new Map() }; room.peers.set(msg.peerId, peer); }
peer.recvTransport = transport;
return { ok: true, data: params };
}


if (action === 'connectRecvTransport') {
const room = await getRoom(msg.roomId);
const peer = room.peers.get(msg.peerId)!;
await peer.recvTransport!.connect({ dtlsParameters: msg.dtlsParameters });
return { ok: true };
}


if (action === 'consume') {
const room = await getRoom(msg.roomId);
const peer = room.peers.get(msg.peerId)!;
const producerPeer = room.peers.get(msg.producerPeerId)!;
const consumer = await peer.recvTransport!.consume({ producerId: producerPeer.producer!.id, rtpCapabilities: msg.rtpCapabilities, paused: true });
peer.consumers.set(consumer.id, consumer);
return { ok: true, data: { id: consumer.id, kind: consumer.kind, rtpParameters: consumer.rtpParameters, producerId: producerPeer.producer!.id } };
}


if (action === 'resume') {
const room = await getRoom(msg.roomId);
const peer = room.peers.get(msg.peerId)!;
const consumer = peer.consumers.get(msg.consumerId)!;
await consumer.resume();
return { ok: true };
}

if (action === "listProducers") {
  const room = await getRoom(msg.roomId);
  const producerPeers = Array.from(room.peers.values())
    .filter((p) => p.producer)
    .map((p) => ({ peerId: p.id, producerId: p.producer!.id }));
  return { ok: true, data: producerPeers };
}

return { error: 'unknown action' };
},
};
}