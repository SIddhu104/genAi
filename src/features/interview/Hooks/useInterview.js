import {getAllInterviewReports,getInterviewReportById,generateInterviewReport,generateResumePdf} from '../services/interview.api.js'
import {useCallback, useContext} from 'react'
import {InterviewContext} from '../context/interview.context.jsx'
import { useAuth } from '../../auth/Hooks/useAuth.js'
import { useNavigate } from 'react-router-dom'
import { goToCreditPlans, isInsufficientCreditsError } from '../../../shared/credits.js'


export const useInterview = () => {
  const context = useContext(InterviewContext)
  const { updateCredits } = useAuth()
  const navigate = useNavigate()


  if(!context){
    throw new Error('useInterview must be used within an InterviewProvider')
  }

  const {loading, setLoading, report, setReport, reports, setReports} =context

  const generateReport = useCallback(async({selfDescription,jobDescription,resumeFile})=>{
    setLoading(true)
    try{
      const data = await generateInterviewReport({selfDescription,jobDescription,resumeFile})
      if (Number.isFinite(data?.creditsRemaining)) updateCredits(data.creditsRemaining)
      if (data?.interviewReport) {
        setReport(data.interviewReport)
      }
      return data?.interviewReport || null;
    }catch(error){
      if (isInsufficientCreditsError(error)) {
        goToCreditPlans(navigate, error.response?.data?.message)
      }
      console.error('Error generating interview report:', error)
      throw error;
    }finally{
      setLoading(false)
    }
  }, [navigate, setLoading, setReport, updateCredits])

  const fetchReportById = useCallback(async(id)=>{
        setLoading(true)
        setReport(null);
        try{
            const data = await getInterviewReportById(id)
            if (data?.interviewReport) {
                setReport(data.interviewReport)
            }
            return data?.interviewReport || null;
          }catch(error){
            console.error('Error fetching interview report:', error)
            throw error;
        }finally{
          setLoading(false)
        }
      }, [setLoading, setReport])


    const getAllReports = useCallback(async()=>{
        setLoading(true)
        try{
          const data = await getAllInterviewReports()
          if (data?.interviewReports) {
            setReports(data.interviewReports)
          }
          return data?.interviewReports || [];
        }catch(error){
            console.error('Error fetching all interview reports:', error)
            throw error;
          }finally{
            setLoading(false)
          }
    }, [setLoading, setReports])

  const getResumepdf = useCallback(async ({ interviewReportId }) => {
    setLoading(true)

    try {
      const data = await generateResumePdf({ interviewReportId })
      if (Number.isFinite(data?.creditsRemaining)) updateCredits(data.creditsRemaining)
      if (data?.html) {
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

        iframe.contentWindow.focus();
        iframe.contentWindow.print();

        setTimeout(() => {
          if (iframe && iframe.parentNode) {
            document.body.removeChild(iframe);
          }
        }, 2000);
      }
      return data;
    } catch (error) {
      if (isInsufficientCreditsError(error)) {
        goToCreditPlans(navigate, error.response?.data?.message)
      }
      console.error('Error generating resume pdf:', error)
      throw error;
    } finally {
      setLoading(false)
    }
  }, [navigate, setLoading, updateCredits])


return  {loading, report,  reports, generateReport, fetchReportById, getAllReports,getResumepdf}    
}