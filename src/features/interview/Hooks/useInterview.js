import {getAllInterviewReports,getInterviewReportById,generateInterviewReport,generateResumePdf} from '../services/interview.api.js'
import {useContext} from 'react'
import {InterviewContext} from '../context/interview.context.jsx'


export const useInterview = () => {
  const context = useContext(InterviewContext)


  if(!context){
    throw new Error('useInterview must be used within an InterviewProvider')
  }

  const {loading, setLoading, report, setReport, reports, setReports} =context

  const generateReport = async({selfDescription,jobDescription,resumeFile})=>{
    setLoading(true)
    let data = null
    try{
      data = await generateInterviewReport({selfDescription,jobDescription,resumeFile})
      if (data?.interviewReport) {
        setReport(data.interviewReport)
      }
    }catch(error){
      console.error('Error generating interview report:', error)
    }finally{
      setLoading(false)
    }
    return data?.interviewReport || null;
  }


  const fetchReportById = async(id)=>{
        setLoading(true)
        let data = null;
        try{
            data = await getInterviewReportById(id)   
            if (data?.interviewReport) {
                setReport(data.interviewReport)
            }
            
          }catch(error){
            console.error('Error fetching interview report:', error)
        }finally{
          setLoading(false)
        }
        return data?.interviewReport || null;
      }


    const getAllReports = async()=>{
        setLoading(true)
        let data = null;
        try{
          data = await getAllInterviewReports()  
          if (data?.interviewReports) {
            setReports(data.interviewReports)
          }
          
        }catch(error){
            console.error('Error fetching all interview reports:', error)
          }finally{
            setLoading(false)
          }
          return data?.interviewReports || [];
    }

  const getResumepdf =async ({interviewReportId})=>{
    setLoading(true)
    let data = null

    try {
      data = await generateResumePdf({interviewReportId})
      const url = window.URL.createObjectURL(new Blob([data],{type: 'application/pdf'}))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download',`resume_${interviewReportId}.pdf`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
     
    }catch(error){
      console.error('Error generating resume pdf:', error)
    }finally{
      setLoading(false)
    }
    return data
  }


return  {loading, report,  reports, generateReport, fetchReportById, getAllReports,getResumepdf}    
}