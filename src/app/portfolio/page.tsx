'use client';

import { useEffect, useState } from 'react';
import Atropos from 'atropos/react';
import { ExternalLink, Github } from 'lucide-react';
import { fetchCSVDataLegacy, getImagePath } from '@/lib/csv-api';

interface Project {
  title: string;
  description: string;
  image: string;
  technologies: string[];
  live_demo: string;
  source_code: string;
  imagePath?: string;
}

export default function Portfolio() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize Atropos
    if (typeof window !== 'undefined') {
      import('atropos/css');
    }

    // Load projects data from CSV
    const loadData = async () => {
      try {
        const projectsData = await fetchCSVDataLegacy('projects.csv');
        const formattedProjects = await Promise.all(
          projectsData.map(async (item) => {
            const imagePath = getImagePath(item.image);
            return {
              title: item.title,
              description: item.description,
              image: item.image,
              imagePath,
              technologies: item.technologies ? item.technologies.split(',') : [],
              live_demo: item.live_demo,
              source_code: item.source_code
            };
          })
        );
        setProjects(formattedProjects);
      } catch (error) {
        console.error('Error loading portfolio data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-7xl flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-7xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">Portfolio</h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          A collection of my recent projects showcasing modern web development techniques, 
          responsive design, and interactive user experiences.
        </p>
      </div>

      {/* Projects Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {projects.map((project, index) => (
          <div key={index} className="group">
            <Atropos
              className="my-atropos h-full"
              shadow={true}
              highlight={true}
              rotateXMax={10}
              rotateYMax={10}
              stretchX={0}
              stretchY={0}
              stretchZ={0}
            >
              <div className="bg-card border border-border rounded-xl overflow-hidden h-full flex flex-col hover:shadow-2xl transition-all duration-300">
                {/* Project Image with 3D effect */}
                <div className="relative h-48 overflow-hidden" data-atropos-offset="0">
                  <img
                    src={project.imagePath || ''}
                    alt={project.title}
                    className="w-full h-full object-cover"
                    data-atropos-offset="5"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = `https://via.placeholder.com/600x400/4a5568/ffffff?text=${encodeURIComponent(project.title)}`;
                    }}
                  />
                  <div 
                    className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent"
                    data-atropos-offset="10"
                  />
                </div>

                {/* Project Content */}
                <div className="p-6 flex-1 flex flex-col" data-atropos-offset="15">
                  <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">
                    {project.title}
                  </h3>
                  
                  <p className="text-muted-foreground mb-4 flex-1 leading-relaxed">
                    {project.description}
                  </p>

                  {/* Technologies */}
                  <div className="mb-6">
                    <div className="flex flex-wrap gap-2">
                      {project.technologies.map((tech, techIndex) => (
                        <span
                          key={techIndex}
                          className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium"
                        >
                          {tech.trim()}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 mt-auto">
                    <a
                      href={project.live_demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 group/btn"
                    >
                      <button className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-all duration-200 transform hover:scale-105 flex items-center justify-center gap-2">
                        <ExternalLink className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                        Live Demo
                      </button>
                    </a>
                    
                    <a
                      href={project.source_code}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 group/btn"
                    >
                      <button className="w-full px-4 py-2 bg-secondary text-secondary-foreground rounded-lg font-medium hover:bg-secondary/80 transition-all duration-200 transform hover:scale-105 border border-border flex items-center justify-center gap-2">
                        <Github className="w-4 h-4 group-hover/btn:translate-y-1 transition-transform" />
                        Source Code
                      </button>
                    </a>
                  </div>
                </div>
              </div>
            </Atropos>
          </div>
        ))}
      </div>

      {/* Decorative Elements */}
      <div className="absolute top-40 left-10 w-32 h-32 bg-primary/5 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-40 right-10 w-48 h-48 bg-primary/5 rounded-full blur-3xl animate-pulse" />
    </div>
  );
}