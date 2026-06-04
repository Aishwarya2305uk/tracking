import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header";
import Tagline from "./Tagline";
import Helmet from "react-helmet";
import HealthcareAssistantChat from "./HealthcareAssistantChat";

function Home(){

    const redirect = useNavigate()

    useEffect(()=>{

        if(localStorage.getItem("token")){
            redirect("/dashboard")  
        }
    },[redirect])

    return(
        <>
        <Helmet>
            <title>Track Your Ambulance</title>
            <meta
      name="description"
      content="Track Your Ambulance — Real-time ambulance tracking at your fingertips"
    />
        </Helmet>
        <div className="main_homepage_blob_image">
            <div className="main_content">
                <Header />
                <Tagline />
                <HealthcareAssistantChat />
                
            </div>
        </div>
        </>
    )
}

export default Home;
