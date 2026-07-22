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

  const getResumepdf = async ({ interviewReportId }) => {
    setLoading(true)
    let data = null

    try {
      data = await generateResumePdf({ interviewReportId })
      if (data?.html) {
        const printWindow = window.open("", "_blank");
        if (printWindow) {
          printWindow.document.write(data.html);
          printWindow.document.close();
          
          printWindow.onload = () => {
            printWindow.focus();
            printWindow.print();
          };
          
          // Fallback in case onload does not trigger automatically
          setTimeout(() => {
            if (printWindow) {
              printWindow.focus();
              printWindow.print();
            }
          }, 500);
        } else {
          alert("Please allow popups to download/print the resume.");
        }
      }
    } catch (error) {
      console.error('Error generating resume pdf:', error)
    } finally {
      setLoading(false)
    }
    return data
  }


return  {loading, report,  reports, generateReport, fetchReportById, getAllReports,getResumepdf}    
}