import { useEffect, useState } from "react";
import ProjectCreation from "../components/ProjectCreation";
import ProjectList from "../components/ProjectList";
import ImageUpload from "../components/ImageUpload";
import ImageGallery from "../components/ImageGallery";
import logo from '../assets/logo.svg'
import axiosInstance from "../utils/axios";

const DashboardPage = () => {
    const [projects, setProjects] = useState([])
    const [activeProject, setActiveProject] = useState(null)
    const [images, setImages] = useState([])

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const res = await axiosInstance.get("/api/projects");
                const data = Array.isArray(res.data) ? res.data : [];
                setProjects(data);
            } catch (err) {
                console.error("Error fetching projects:", err);
            }
        };
        fetchProjects();
    }, []);

    const handleProjectSelect = async (project) => {
        setActiveProject(project);
        try {
            const res = await axiosInstance.get(
                `/api/images/${project._id}`
            );
            setImages(res.data);
        } catch (err) {
            console.error("Error loading images:", err);
        }
    };
    return (
        <div>
            <div className="mb-4 h-14 text-white bg-emerald-800 flex items-center gap-4 px-4 border-b-1" >
                <img src={logo} alt="Logo" />
                <h1 className="text-2xl font-bold">DesignSight</h1>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Left column */}
                <div className="md:col-span-1 space-y-6">
                    <div className="bg-emerald-50 shadow rounded-xl p-4">
                        <ProjectCreation
                            onProjectCreated={(project) =>
                                setProjects((prev) => [...prev, project])
                            }
                        />
                    </div>

                    <div className="bg-emerald-50 shadow rounded-xl p-4">
                        <h2 className="text-lg font-semibold mb-1 italic">Projects</h2>
                        <ProjectList projects={projects} onSelect={handleProjectSelect} />
                    </div>
                </div>

                {/* Right column */}
                <div className="md:col-span-2">
                    {activeProject ? (
                        <div className="bg-white shadow rounded-xl p-6">
                            <h2 className="text-xl font-bold mb-4 italic">
                                Upload Images for : {activeProject.name}
                            </h2>
                            <ImageUpload projectId={activeProject._id} onUploadSuccess={(newImage) => setImages((prev) => [...prev, newImage])} />
                            <div className="mt-6">
                                <ImageGallery images={images} />
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-full text-gray-500 italic">
                            Select a project to view details
                        </div>
                    )}
                </div>
            </div>
        </div>
    );

}

export default DashboardPage