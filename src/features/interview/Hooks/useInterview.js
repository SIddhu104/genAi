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
        // Create a hidden iframe
        const iframe = document.createElement("iframe");
        iframe.style.position = "fixed";
        iframe.style.right = "0";
        iframe.style.bottom = "0";
        iframe.style.width = "0";
        iframe.style.height = "0";
        iframe.style.border = "none";
        document.body.appendChild(iframe);

        const doc = iframe.contentDocument || iframe.contentWindow.document;
        doc.open();
        doc.write(data.html);
        doc.close();

        // Trigger print dialog on the iframe content
        iframe.contentWindow.focus();
        iframe.contentWindow.print();

        // Cleanup the iframe after print dialog is opened/handled
        setTimeout(() => {
          if (iframe && iframe.parentNode) {
            document.body.removeChild(iframe);
          }
        }, 2000);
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