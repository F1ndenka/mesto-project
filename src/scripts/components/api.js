const group = import.meta.env.VITE_GROUP_ID;
const token = import.meta.env.VITE_MESTO_TOKEN;

const config = {
  baseUrl: 'https://mesto.nomoreparties.co/v1/' + group,
  headers: { authorization: token, 'Content-Type': 'application/json' }
};

async function request(path, method = 'GET', data) {
  if (!group || !token) throw new Error('Укажите группу и токен в .env.local и перезапустите проект');
  const response = await fetch(config.baseUrl + path, {
    method,
    headers: config.headers,
    body: JSON.stringify(data)
  });
  if (!response.ok) throw new Error('Ошибка сервера: ' + response.status);
  if (response.status !== 204) return response.json();
}

export const getUser = () => request('/users/me');
export const getCards = () => request('/cards');
export const editUser = (name, about) => request('/users/me', 'PATCH', { name, about });
export const editAvatar = avatar => request('/users/me/avatar', 'PATCH', { avatar });
export const addCard = (name, link) => request('/cards', 'POST', { name, link });
export const deleteCard = id => request('/cards/' + id, 'DELETE');
export const changeLike = (id, liked) => request('/cards/likes/' + id, liked ? 'DELETE' : 'PUT');
