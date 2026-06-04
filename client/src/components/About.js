import Header from "./Header";


export default function About() {
    return (
        <>
            <div className="main_homepage_blob_image">
                <div className="main_content">
                    <Header />
                    <div className="blog_container">
                        <h1 style={{ "color": "#ff5049" }} >About</h1>
                        <p><b style={{ "color": "#ff5049" }}>Track Your Ambulance</b> is a web-based platform for requesting and tracking ambulance services. It connects users with available ambulances and provides real-time location updates.</p>
                        <p>The application is built using the PERN stack (PostgreSQL, Express.js, React, Node.js) and uses JWT-based authentication to manage user sessions securely.</p>
                        <p>For questions or support, please use the Contact page.</p>








                    </div>

                </div></div>
        </>
    )
}