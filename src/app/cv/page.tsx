'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Briefcase, GraduationCap, Code, Award } from "lucide-react";
import { fetchCSVDataLegacy } from '@/lib/csv-api';

interface WorkExperience {
  title: string;
  company: string;
  period: string;
  description: string;
  achievements: string[];
}

interface Education {
  degree: string;
  institution: string;
  period: string;
  description: string;
}

interface Skill {
  category: string;
  skill: string;
}

interface Certificate {
  name: string;
  issuer: string;
  date: string;
  description: string;
}

export default function CV() {
  const [workExperience, setWorkExperience] = useState<WorkExperience[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [skills, setSkills] = useState<{ [key: string]: string[] }>({});
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Load work experience data
        const workData = await fetchCSVDataLegacy('work_experience.csv');
        const formattedWork = workData.map(item => ({
          title: item.title,
          company: item.company,
          period: item.period,
          description: item.description,
          achievements: item.achievements ? item.achievements.split(';') : []
        }));
        setWorkExperience(formattedWork);

        // Load education data
        const educationData = await fetchCSVDataLegacy('education.csv');
        const formattedEducation = educationData.map(item => ({
          degree: item.degree,
          institution: item.institution,
          period: item.period,
          description: item.description
        }));
        setEducation(formattedEducation);

        // Load skills data
        const skillsData = await fetchCSVDataLegacy('skills.csv');
        const groupedSkills: { [key: string]: string[] } = {};
        skillsData.forEach(item => {
          if (!groupedSkills[item.category]) {
            groupedSkills[item.category] = [];
          }
          groupedSkills[item.category].push(item.skill);
        });
        setSkills(groupedSkills);

        // Load certificates data
        const certificatesData = await fetchCSVDataLegacy('certificates.csv');
        const formattedCertificates = certificatesData.map(item => ({
          name: item.name,
          issuer: item.issuer,
          date: item.date,
          description: item.description
        }));
        setCertificates(formattedCertificates);
      } catch (error) {
        console.error('Error loading CV data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-6xl flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">Curriculum Vitae</h1>
        <p className="text-xl text-muted-foreground mb-8">Professional Experience & Qualifications</p>
        
        <Button className="group" size="lg">
          <Download className="w-4 h-4 mr-2 group-hover:translate-y-1 transition-transform" />
          Download PDF CV
        </Button>
      </div>

      {/* Work Experience */}
      <section className="mb-12">
        <div className="flex items-center gap-3 mb-8">
          <Briefcase className="w-6 h-6 text-primary" />
          <h2 className="text-3xl font-bold">Work Experience</h2>
        </div>
        
        <div className="space-y-6">
          {workExperience.map((exp, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl">{exp.title}</CardTitle>
                    <CardDescription className="text-lg font-medium text-primary">
                      {exp.company}
                    </CardDescription>
                  </div>
                  <span className="text-sm text-muted-foreground bg-secondary px-3 py-1 rounded-full">
                    {exp.period}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">{exp.description}</p>
                {exp.achievements.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-semibold">Key Achievements:</h4>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      {exp.achievements.map((achievement, i) => (
                        <li key={i}>{achievement}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Education */}
      <section className="mb-12">
        <div className="flex items-center gap-3 mb-8">
          <GraduationCap className="w-6 h-6 text-primary" />
          <h2 className="text-3xl font-bold">Education</h2>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6">
          {education.map((edu, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl">{edu.degree}</CardTitle>
                    <CardDescription className="text-lg font-medium text-primary">
                      {edu.institution}
                    </CardDescription>
                  </div>
                  <span className="text-sm text-muted-foreground bg-secondary px-3 py-1 rounded-full">
                    {edu.period}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{edu.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Skills */}
      <section className="mb-12">
        <div className="flex items-center gap-3 mb-8">
          <Code className="w-6 h-6 text-primary" />
          <h2 className="text-3xl font-bold">Skills</h2>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6">
          {Object.entries(skills).map(([category, skillList], index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
              <CardHeader>
                <CardTitle className="text-lg capitalize">{category}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {skillList.map((skill, skillIndex) => (
                    <span
                      key={skillIndex}
                      className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Certificates */}
      <section>
        <div className="flex items-center gap-3 mb-8">
          <Award className="w-6 h-6 text-primary" />
          <h2 className="text-3xl font-bold">Certificates</h2>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificates.map((cert, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
              <CardHeader>
                <CardTitle className="text-lg">{cert.name}</CardTitle>
                <CardDescription className="text-primary">
                  {cert.issuer} • {cert.date}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">{cert.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}