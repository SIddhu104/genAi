import axios from 'axios'

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
    withCredentials:true
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export const registerfunc=async ({username,email,password})=>{
 
   try {
    const response =await api.post('/api/auth/register',{
    username,email,password
  }) 

  return response.data 
   } catch (error) {
      console.error(error)
   } 

}

export const loginfunc =async({email,password})=>{
  try {
    const response = await api.post('/api/auth/login',{
     email,password
    },)

    return response.data

  } catch (error) {
    console.log(error)
  } 
}

export const logoutfunc =async()=>{
try {
    const response =await  api.get('/api/auth/logout')

    return response.data
} catch (error) {
    console.log(error)
}
}

export const getMefunc = async () => {
  try {
    const response = await api.get('/api/auth/get-me')
    return response.data
  } catch (error) {
    console.log(error)
    return null
  }
}