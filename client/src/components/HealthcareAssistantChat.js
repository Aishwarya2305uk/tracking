import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const CRITICAL_KEYWORDS = [
    "chest pain",
    "unconscious",
    "not breathing",
    "can't breathe",
    "cant breathe",
    "heavy bleeding",
    "severe bleeding",
    "bleeding heavily",
    "collapsed",
    "stroke",
    "heart attack"
];

const EMERGENCY_KEYWORDS = [
    "emergency",
    "ambulance",
    "help",
    "urgent",
    "accident",
    "injury",
    "heart",
    "bleeding",
    "unconscious",
    "breathing",
    "critical"
];

const YES_WORDS = ["yes", "y", "confirm", "book", "go ahead", "arrange", "please do"];
const NO_WORDS = ["no", "n", "cancel", "stop", "not now"];

const normalize = (value = "") => value.toLowerCase().trim();

const containsAny = (value, keywords) => keywords.some((keyword) => value.includes(keyword));

const getEmergencyType = (value) => {
    const text = normalize(value);

    if (containsAny(text, ["accident", "crash", "collision", "injury", "road"])) {
        return "accident";
    }

    if (containsAny(text, ["heart", "chest pain", "cardiac"])) {
        return "heart issue";
    }

    if (containsAny(text, ["bleeding", "blood", "wound"])) {
        return "bleeding";
    }

    if (containsAny(text, ["breathing", "breath", "asthma", "oxygen"])) {
        return "breathing issue";
    }

    if (containsAny(text, ["pregnancy", "labor", "delivery"])) {
        return "pregnancy emergency";
    }

    if (containsAny(text, ["stroke", "fainted", "unconscious", "collapsed"])) {
        return "critical emergency";
    }

    if (containsAny(text, ["transport", "non emergency", "checkup", "appointment"])) {
        return "patient transport";
    }

    return "";
};

const getNearestAmbulance = (emergencyType) => {
    if (emergencyType === "heart issue" || emergencyType === "critical emergency") {
        return "Nearest ambulance: Advanced Life Support Unit A-12, about 6 minutes away.";
    }

    if (emergencyType === "bleeding" || emergencyType === "accident") {
        return "Nearest ambulance: Trauma Response Unit T-04, about 7 minutes away.";
    }

    if (emergencyType === "patient transport") {
        return "Nearest ambulance: Patient Transport Unit P-09, about 12 minutes away.";
    }

    return "Nearest ambulance: Support Unit S-21, about 8 minutes away.";
};

const getGeneralGuidance = (value) => {
    const text = normalize(value);

    if (containsAny(text, CRITICAL_KEYWORDS)) {
        return "This sounds serious. Please call emergency services right now. If you need ambulance support here too, share your location.";
    }

    if (containsAny(text, ["fever", "temperature"])) {
        return "I can't diagnose symptoms. If the fever is high, persistent, or paired with breathing trouble, seek urgent medical help. I can also help book an ambulance.";
    }

    if (containsAny(text, ["bleeding", "cut", "wound"])) {
        return "I can't diagnose the injury. If bleeding is heavy, call emergency services now. If safe, apply firm pressure with a clean cloth.";
    }

    if (containsAny(text, ["chest pain", "heart"])) {
        return "Chest pain can be urgent. Please call emergency services immediately. If you want, I can also help start an ambulance request.";
    }

    if (containsAny(text, ["breathing", "shortness of breath"])) {
        return "Breathing trouble can become urgent quickly. Please call emergency services now if it is severe or worsening.";
    }

    if (containsAny(text, ["eta", "how long", "arrival"])) {
        return "Ambulance arrival time depends on availability and distance. I can help you start a request and suggest the nearest ambulance.";
    }

    if (containsAny(text, ["details", "what do you need", "what information"])) {
        return "I usually need your name, location, and the type of emergency. I can collect them step by step.";
    }

    return "I can help with ambulance support and basic safety guidance. I can't diagnose symptoms. If this is urgent, tell me it is an emergency and I will guide you.";
};

const buildMessage = (sender, text) => ({
    id: `${sender}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    sender,
    text
});

function HealthcareAssistantChat() {
    const navigate = useNavigate();
    const chatEndRef = useRef(null);
    const [input, setInput] = useState("");
    const [stage, setStage] = useState("awaiting_need");
    const [requestDetails, setRequestDetails] = useState({
        name: "",
        location: "",
        emergencyType: ""
    });
    const [messages, setMessages] = useState(() => ([
        buildMessage("bot", "Hello, I am your Track Your Ambulance assistant."),
        buildMessage("bot", "How can I help you today?")
    ]));

    const quickReplies = useMemo(() => {
        if (stage === "awaiting_need") {
            return ["Emergency help", "Book ambulance", "General question"];
        }

        if (stage === "confirm_request") {
            return ["Yes, confirm", "No, cancel"];
        }

        if (stage === "general_follow_up") {
            return ["Book ambulance", "Emergency help"];
        }

        return [];
    }, [stage]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const addBotMessage = (text) => {
        setMessages((current) => [...current, buildMessage("bot", text)]);
    };

    const addUserMessage = (text) => {
        setMessages((current) => [...current, buildMessage("user", text)]);
    };

    const startEmergencyFlow = (incomingText = "") => {
        const detectedType = getEmergencyType(incomingText);

        if (containsAny(normalize(incomingText), CRITICAL_KEYWORDS)) {
            addBotMessage("This sounds critical. Please call emergency services right now.");
        }

        if (detectedType) {
            setRequestDetails((current) => ({
                ...current,
                emergencyType: detectedType
            }));
        }

        addBotMessage("I am here to help. Is this an emergency? Please share your location.");
        setStage("collect_location");
    };

    const handleNeedStage = (value) => {
        const text = normalize(value);

        if (containsAny(text, EMERGENCY_KEYWORDS)) {
            startEmergencyFlow(value);
            return;
        }

        addBotMessage(getGeneralGuidance(value));
        addBotMessage("Would you like help booking an ambulance?");
        setStage("general_follow_up");
    };

    const handleLocationStage = (value) => {
        setRequestDetails((current) => ({
            ...current,
            location: value.trim()
        }));

        addBotMessage("Please tell me the type of emergency.");
        setStage("collect_emergency_type");
    };

    const handleEmergencyTypeStage = (value) => {
        const detectedType = getEmergencyType(value) || value.trim();

        setRequestDetails((current) => ({
            ...current,
            emergencyType: detectedType
        }));

        if (containsAny(normalize(value), CRITICAL_KEYWORDS)) {
            addBotMessage("Please call emergency services immediately while help is being arranged.");
        }

        addBotMessage("Please share your name.");
        setStage("collect_name");
    };

    const handleNameStage = (value) => {
        const nextDetails = {
            ...requestDetails,
            name: value.trim()
        };

        setRequestDetails(nextDetails);
        addBotMessage(getNearestAmbulance(nextDetails.emergencyType));
        addBotMessage(`Please confirm the request for ${nextDetails.name || "the patient"} at ${nextDetails.location}.`);
        setStage("confirm_request");
    };

    const resetConversation = () => {
        setStage("awaiting_need");
        setRequestDetails({
            name: "",
            location: "",
            emergencyType: ""
        });
    };

    const handleConfirmStage = (value) => {
        const text = normalize(value);

        if (containsAny(text, YES_WORDS)) {
            addBotMessage("Ambulance request confirmed.");
            addBotMessage("Ambulance is being arranged. Stay calm.");
            addBotMessage("For live tracking in the system, please log in or create an account.");
            setStage("completed");
            return;
        }

        if (containsAny(text, NO_WORDS)) {
            addBotMessage("No problem. If you still need help, tell me the emergency or ask a general question.");
            resetConversation();
            return;
        }

        addBotMessage("Please reply with yes to confirm or no to cancel.");
    };

    const handleGeneralFollowUpStage = (value) => {
        const text = normalize(value);

        if (containsAny(text, YES_WORDS) || containsAny(text, ["book", "ambulance", "emergency"])) {
            startEmergencyFlow(value);
            return;
        }

        if (containsAny(text, NO_WORDS)) {
            addBotMessage("Alright. I am here if you need ambulance help later.");
            resetConversation();
            return;
        }

        addBotMessage(getGeneralGuidance(value));
        addBotMessage("If you need an ambulance, just say emergency.");
    };

    const handleCompletedStage = () => {
        addBotMessage("If you need another request, please start a new conversation.");
        resetConversation();
    };

    const handleSubmit = (submittedValue) => {
        const value = submittedValue.trim();

        if (!value) {
            return;
        }

        addUserMessage(value);
        setInput("");

        if (stage === "awaiting_need") {
            handleNeedStage(value);
            return;
        }

        if (stage === "collect_location") {
            handleLocationStage(value);
            return;
        }

        if (stage === "collect_emergency_type") {
            handleEmergencyTypeStage(value);
            return;
        }

        if (stage === "collect_name") {
            handleNameStage(value);
            return;
        }

        if (stage === "confirm_request") {
            handleConfirmStage(value);
            return;
        }

        if (stage === "general_follow_up") {
            handleGeneralFollowUpStage(value);
            return;
        }

        handleCompletedStage();
    };

    return (
        <section className="assistant_section">
            <div className="assistant_intro">
                <p className="assistant_label">Healthcare Assistant</p>
                <h2>Guided support for ambulance requests</h2>
                <p>
                    Short, calm help for emergency and non-emergency ambulance needs.
                </p>
                <div className="assistant_intro_actions">
                    <motion.button whileTap={{ scale: 0.95 }} onClick={() => navigate("/signup")}>
                        Create account
                    </motion.button>
                    <motion.button
                        whileTap={{ scale: 0.95 }}
                        className="assistant_secondary_button"
                        onClick={() => navigate("/login")}
                    >
                        Log in
                    </motion.button>
                </div>
            </div>

            <div className="assistant_chat_card">
                <div className="assistant_chat_header">
                    <div>
                        <h3>Track Your Ambulance Assistant</h3>
                        <p>Emergency-safe, non-diagnostic support</p>
                    </div>
                    <span>24/7</span>
                </div>

                <div className="assistant_messages">
                    {messages.map((message) => (
                        <div
                            key={message.id}
                            className={`assistant_message ${message.sender === "bot" ? "assistant_bot" : "assistant_user"}`}
                        >
                            <p>{message.text}</p>
                        </div>
                    ))}
                    <div ref={chatEndRef} />
                </div>

                {quickReplies.length > 0 ? (
                    <div className="assistant_quick_replies">
                        {quickReplies.map((reply) => (
                            <button key={reply} type="button" onClick={() => handleSubmit(reply)}>
                                {reply}
                            </button>
                        ))}
                    </div>
                ) : null}

                <form
                    className="assistant_input_row"
                    onSubmit={(event) => {
                        event.preventDefault();
                        handleSubmit(input);
                    }}
                >
                    <input
                        type="text"
                        value={input}
                        onChange={(event) => setInput(event.target.value)}
                        placeholder="Type your message"
                        aria-label="Chat with the healthcare assistant"
                    />
                    <button type="submit">Send</button>
                </form>
            </div>
        </section>
    );
}

export default HealthcareAssistantChat;
