import axios from "axios";

const api =axios.create({
    baseURL: `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api`,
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

/**
 * @description Generates an interview report by sending self-description, job description, and resume file to the backend API.
 */
export const generateInterviewReport = async({selfDescription,jobDescription,resumeFile})=>{
  const formData =new FormData()
  formData.append('selfDescription',selfDescription)
  formData.append('jobDescription',jobDescription)
  formData.append('resume',resumeFile)
   const response = await api.post('/interview/',formData,{
    headers:{
      'Content-Type':'multipart/form-data'
    }
  })
  return response.data
}

/**
 * @description Retrieves an interview report by its ID from the backend API.
 */
export const getInterviewReportById = async(id)=>{
    const response = await api.get(`/interview/report/${id}`)

    return response.data
}

/**
 * @description Retrieves all interview reports from the backend API.
 */

export const getAllInterviewReports = async()=>{
    const response = await api.get('/interview/reports')   
    
    return response.data
}

/** 
 * @description Generates a resume PDF based on the user's self-description and job description by sending a request to the backend API.
 */
export const generateResumePdf = async ({ interviewReportId }) => {
    const response = await api.post(`/interview/resume/pdf/${interviewReportId}`, null)

    return response.data
}