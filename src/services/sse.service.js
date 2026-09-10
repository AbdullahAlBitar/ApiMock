// Open inspector streams, grouped by user id.
const clientsByUser = new Map();

function addClient(userId, res) {
  let set = clientsByUser.get(userId);
  if (!set) {
    set = new Set();
    clientsByUser.set(userId, set);
  }
  set.add(res);
}

function removeClient(userId, res) {
  const set = clientsByUser.get(userId);
  if (!set) return;
  set.delete(res);
  if (!set.size) clientsByUser.delete(userId);
}

function send(res, event, data) {
  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

function broadcast(userId, event, data) {
  const set = clientsByUser.get(userId);
  if (!set) return;
  for (const client of set) {
    send(client, event, data);
  }
}

module.exports = { addClient, broadcast, removeClient, send };
