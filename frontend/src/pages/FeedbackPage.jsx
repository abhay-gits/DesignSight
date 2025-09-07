import FeedbackViewer from "../components/FeedbackViewer"

const FeedbackPage = () => {
    const sampleFeedback = [
        { x: 0.1, y: 0.1, w: 0.3, h: 0.2, message: "Increase contrast", roleTags: ["Designer"], severity: "medium" },
        { x: 0.5, y: 0.5, w: 0.2, h: 0.2, message: "Text too small", roleTags: ["Developer"], severity: "high" },
        { x: 0.3, y: 0.7, w: 0.4, h: 0.1, message: "Good alignment", roleTags: ["Reviewer"], severity: "low" },
    ];
    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-4">AI Analysis</h1>
            <FeedbackViewer
                feedback={sampleFeedback}
            />
        </div>
    )
}

export default FeedbackPage