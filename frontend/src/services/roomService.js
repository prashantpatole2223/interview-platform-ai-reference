import api from './api';

export const createRoom = async ({ title, description, scheduledAt }) => {
  const { data } = await api.post('/rooms', { title, description, scheduledAt });
  return data.data.room;
};

export const joinRoomByCode = async (code) => {
  const { data } = await api.post('/rooms/join', { code });
  return data.data.room;
};

export const getMyRooms = async () => {
  const { data } = await api.get('/rooms/mine');
  return data.data.rooms;
};

export const getRoomByCode = async (code) => {
  const { data } = await api.get(`/rooms/${code}`);
  return data.data.room;
};

export const endRoom = async (code) => {
  const { data } = await api.patch(`/rooms/${code}/end`);
  return data.data.room;
};

export const getRoomMessages = async (code) => {
  const { data } = await api.get(`/rooms/${code}/messages`);
  return data.data.messages;
};
