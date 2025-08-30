'use client';

import { useEffect, useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import Atropos from 'atropos/react';
import { ExternalLink, Github } from 'lucide-react';
import { fetchCSVDataLegacy, getImagePath } from '@/lib/csv-api';
import { SearchFilter } from '@/components/SearchFilter';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { LoadingPage, LoadingCard } from '@/components/ui/loading';
import { ErrorDisplay, CSVErrorDisplay } from '@/components/ui/error';
import { LazyImage } from '@/components/ui/lazy-image';
import { useReducedMotion } from '@/lib/accessibility';
import { performanceMonitor, trackCSVLoading } from '@/lib/performance';

interface Project {
  title: string;
  description: string;
  image: string;
  technologies: string[];
  live_demo: string;
  source_code: string;
  imagePath?: string;
}

export default function EnhancedPortfolio() {
  const [allProjects, setAllProjects] = useState<Project[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [csvErrors, setCsvErrors] = useState<string[]>([]);
  const [csvWarnings, setCsvWarnings] = useState<string[]>([]);
  const prefersReducedMotion = useReducedMotion();

  const loadData = async () => {
    setLoading(true);
    setError(null);
    setCsvErrors([]);
    setCsvWarnings([]);

    try {
      const projectsData = await fetchCSVDataLegacy('projects.csv');
      
      if (!projectsData || projectsData.length === 0) {
        setError('No projects data found');
        return;
      }

      const formattedProjects = projectsData.map((item) => {
        const imagePath = getImagePath(item.image);
        return {
          title: item.title,
          description: item.description,
          image: item.image,
          imagePath,
          technologies: item.technologies ? item.technologies.split(',').map(t => t.trim()) : [],
          live_demo: item.live_demo,
          source_code: item.source_code
        };
      });

      setAllProjects(formattedProjects);
      setFilteredProjects(formattedProjects);
    } catch (error) {
      console.error('Error loading portfolio data:', error);
      setError(error instanceof Error ? error.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Initialize Atropos
    if (typeof window !== 'undefined' && !prefersReducedMotion) {
      import('atropos/css');
    }

    loadData();
  }, [prefersReducedMotion]);

  // Get unique technologies for filtering
  const availableTechnologies = useMemo(() => {
    const techs = allProjects.flatMap(project => project.technologies);
    return [...new Set(techs)].sort();
  }, [allProjects]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-7xl">
        <div className="text-center mb-12">
          <div className="h-12 bg-muted rounded-md w-64 mx-auto mb-4 animate-pulse" />
          <div className="h-6 bg-muted rounded-md w-96 mx-auto animate-pulse" />
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {Array.from({ length: 6 }).map((_, index) => (
            <LoadingCard key={index} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-7xl">
        <ErrorDisplay
          title="Failed to Load Portfolio"
          message={error}
          onRetry={loadData}
          onGoHome={() => window.location.href = '/'}
        />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="container mx-auto px-4 py-12 max-w-7xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Enhanced Portfolio</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            A searchable collection of my recent projects showcasing modern web development techniques, 
            responsive design, and interactive user experiences.
          </p>
        </div>

        {/* CSV Errors and Warnings */}
        <CSVErrorDisplay
          errors={csvErrors}
          warnings={csvWarnings}
          fileName="projects.csv"
          onRetry={loadData}
          className="mb-8"
        />

        {/* Search and Filter */}
        <SearchFilter
          data={allProjects}
          searchFields={['title', 'description', 'technologies']}
          filterCategories={[
            {
              key: 'technologies',
              label: 'Technologies',
              options: availableTechnologies
            }
          ]}
          onFilteredDataChange={setFilteredProjects}
          placeholder="Search projects by title, description, or technology..."
          className="mb-8"
        />

        {/* Projects Grid */}
        {filteredProjects.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-muted-foreground text-lg mb-4">
              No projects found matching your criteria
            </div>
            <Button 
              variant="outline" 
              onClick={() => {
                setFilteredProjects(allProjects);
                // Reset filters - you might want to expose this from SearchFilter
              }}
            >
              Show All Projects
            </Button>
          </div>
        ) : (
          <div 
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
            role="region"
            aria-label="Projects portfolio"
          >
            {filteredProjects.map((project, index) => (
              <article 
                key={index} 
                className="group"
                aria-labelledby={`project-title-${index}`}
                aria-describedby={`project-description-${index}`}
              >
                {prefersReducedMotion ? (
                  // Static version for users who prefer reduced motion
                  <div className="bg-card border border-border rounded-xl overflow-hidden h-full flex flex-col hover:shadow-lg transition-shadow duration-300">
                    <div className="relative h-48 overflow-hidden">
                      <LazyImage
                        src={project.imagePath || ''}
                        alt={`Screenshot of ${project.title} project`}
                        className="w-full h-full"
                        fallbackSrc={`https://via.placeholder.com/600x400/4a5568/ffffff?text=${encodeURIComponent(project.title)}`}
                        aspectRatio="video"
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col">
                      <h3 
                        id={`project-title-${index}`}
                        className="text-xl font-bold mb-3 group-hover:text-primary transition-colors"
                      >
                        {project.title}
                      </h3>
                      
                      <p 
                        id={`project-description-${index}`}
                        className="text-muted-foreground mb-4 flex-1 leading-relaxed"
                      >
                        {project.description}
                      </p>

                      <div className="mb-6">
                        <div className="flex flex-wrap gap-2" role="list" aria-label="Technologies used">
                          {project.technologies.map((tech, techIndex) => (
                            <span
                              key={techIndex}
                              role="listitem"
                              className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-3 mt-auto">
                        <a
                          href={project.live_demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 group/btn"
                          aria-label={`View live demo of ${project.title}`}
                        >
                          <button className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-all duration-200 transform hover:scale-105 flex items-center justify-center gap-2">
                            <ExternalLink className="w-4 h-4" />
                            Live Demo
                          </button>
                        </a>
                        
                        <a
                          href={project.source_code}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 group/btn"
                          aria-label={`View source code of ${project.title}`}
                        >
                          <button className="w-full px-4 py-2 bg-secondary text-secondary-foreground rounded-lg font-medium hover:bg-secondary/80 transition-all duration-200 transform hover:scale-105 border border-border flex items-center justify-center gap-2">
                            <Github className="w-4 h-4" />
                            Source Code
                          </button>
                        </a>
                      </div>
                    </div>
                  </div>
                ) : (
                  // 3D version for users who don't prefer reduced motion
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
                      <div className="relative h-48 overflow-hidden" data-atropos-offset="0">
                        <LazyImage
                          src={project.imagePath || ''}
                          alt={`Screenshot of ${project.title} project`}
                          className="w-full h-full"
                          fallbackSrc={`https://via.placeholder.com/600x400/4a5568/ffffff?text=${encodeURIComponent(project.title)}`}
                          aspectRatio="video"
                        />
                        <div 
                          className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent"
                          data-atropos-offset="10"
                        />
                      </div>

                      <div className="p-6 flex-1 flex flex-col" data-atropos-offset="15">
                        <h3 
                          id={`project-title-${index}`}
                          className="text-xl font-bold mb-3 group-hover:text-primary transition-colors"
                        >
                          {project.title}
                        </h3>
                        
                        <p 
                          id={`project-description-${index}`}
                          className="text-muted-foreground mb-4 flex-1 leading-relaxed"
                        >
                          {project.description}
                        </p>

                        <div className="mb-6">
                          <div className="flex flex-wrap gap-2" role="list" aria-label="Technologies used">
                            {project.technologies.map((tech, techIndex) => (
                              <span
                                key={techIndex}
                                role="listitem"
                                className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex gap-3 mt-auto">
                          <a
                            href={project.live_demo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 group/btn"
                            aria-label={`View live demo of ${project.title}`}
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
                            aria-label={`View source code of ${project.title}`}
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
                )}
              </article>
            ))}
          </div>
        )}

        {/* Decorative Elements */}
        {!prefersReducedMotion && (
          <>
            <div className="absolute top-40 left-10 w-32 h-32 bg-primary/5 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-40 right-10 w-48 h-48 bg-primary/5 rounded-full blur-3xl animate-pulse" />
          </>
        )}
      </div>
    </ErrorBoundary>
  );
}
