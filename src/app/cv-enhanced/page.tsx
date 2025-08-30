'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Briefcase, GraduationCap, Code, Award, Phone, Mail, MapPin, Github, Calendar, Heart } from "lucide-react";
import { fetchCSVDataLegacy } from '@/lib/csv-api';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { LoadingPage } from '@/components/ui/loading';
import { ErrorDisplay } from '@/components/ui/error';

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

interface Contact {
  type: string;
  value: string;
  display: string;
}

interface Interest {
  interest: string;
  description: string;
}

export default function EnhancedCV() {
  const [workExperience, setWorkExperience] = useState<WorkExperience[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [skills, setSkills] = useState<{ [key: string]: string[] }>({});
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [interests, setInterests] = useState<Interest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Load all CV data
        const [workData, educationData, skillsData, certificatesData, contactData, interestData] = await Promise.all([
          fetchCSVDataLegacy('work_experience.csv'),
          fetchCSVDataLegacy('education.csv'),
          fetchCSVDataLegacy('skills.csv'),
          fetchCSVDataLegacy('certificates.csv'),
          fetchCSVDataLegacy('contact.csv'),
          fetchCSVDataLegacy('interests.csv')
        ]);

        // Format work experience
        const formattedWork = workData.map(item => ({
          title: item.title,
          company: item.company,
          period: item.period,
          description: item.description,
          achievements: item.achievements ? item.achievements.split(';') : []
        }));
        setWorkExperience(formattedWork);

        // Format education
        const formattedEducation = educationData.map(item => ({
          degree: item.degree,
          institution: item.institution,
          period: item.period,
          description: item.description
        }));
        setEducation(formattedEducation);

        // Format skills
        const groupedSkills: { [key: string]: string[] } = {};
        skillsData.forEach(item => {
          if (!groupedSkills[item.category]) {
            groupedSkills[item.category] = [];
          }
          groupedSkills[item.category].push(item.skill);
        });
        setSkills(groupedSkills);

        // Format certificates
        const formattedCertificates = certificatesData.map(item => ({
          name: item.name,
          issuer: item.issuer,
          date: item.date,
          description: item.description
        }));
        setCertificates(formattedCertificates);

        // Format contacts
        setContacts(contactData);

        // Format interests
        setInterests(interestData);

      } catch (error) {
        console.error('Error loading CV data:', error);
        setError(error instanceof Error ? error.message : 'Failed to load CV data');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const getContactIcon = (type: string) => {
    switch (type) {
      case 'phone': return <Phone className="w-4 h-4" />;
      case 'email': return <Mail className="w-4 h-4" />;
      case 'location': return <MapPin className="w-4 h-4" />;
      case 'github': return <Github className="w-4 h-4" />;
      case 'birth_date': return <Calendar className="w-4 h-4" />;
      default: return null;
    }
  };

  const getContactLink = (contact: Contact) => {
    switch (contact.type) {
      case 'phone':
        return `tel:${contact.value}`;
      case 'email':
        return `mailto:${contact.value}`;
      case 'github':
        return contact.value;
      default:
        return undefined;
    }
  };

  if (loading) {
    return <LoadingPage message="Loading CV data..." />;
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <ErrorDisplay
          title="Failed to Load CV"
          message={error}
          onRetry={() => window.location.reload()}
          onGoHome={() => window.location.href = '/'}
        />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Curriculum Vitae</h1>
          <p className="text-xl text-muted-foreground mb-8">Phan Thái Cường - Software Engineer</p>
          
          <Button className="group" size="lg">
            <Download className="w-4 h-4 mr-2 group-hover:translate-y-1 transition-transform" />
            Download PDF CV
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Contact & Interests */}
          <div className="space-y-6">
            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="w-5 h-5 text-primary" />
                  Contact Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {contacts.map((contact, index) => (
                  <div key={index} className="flex items-center gap-3">
                    {getContactIcon(contact.type)}
                    {getContactLink(contact) ? (
                      <a 
                        href={getContactLink(contact)}
                        className="text-sm text-muted-foreground hover:text-primary transition-colors"
                        target={contact.type === 'github' ? '_blank' : undefined}
                        rel={contact.type === 'github' ? 'noopener noreferrer' : undefined}
                      >
                        {contact.display}
                      </a>
                    ) : (
                      <span className="text-sm text-muted-foreground">
                        {contact.display}
                      </span>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Interests */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="w-5 h-5 text-primary" />
                  Interests
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {interests.map((interest, index) => (
                  <div key={index}>
                    <h4 className="font-medium text-sm">{interest.interest}</h4>
                    <p className="text-xs text-muted-foreground">{interest.description}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Skills */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Code className="w-5 h-5 text-primary" />
                  Skills
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(skills).map(([category, skillList], index) => (
                  <div key={index}>
                    <h4 className="font-medium text-sm mb-2 capitalize">{category}</h4>
                    <div className="flex flex-wrap gap-1">
                      {skillList.map((skill, skillIndex) => (
                        <span
                          key={skillIndex}
                          className="px-2 py-1 bg-primary/10 text-primary rounded text-xs"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Experience, Education, Certificates */}
          <div className="lg:col-span-2 space-y-8">
            {/* Work Experience */}
            <section>
              <div className="flex items-center gap-3 mb-6">
                <Briefcase className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-bold">Work Experience</h2>
              </div>
              
              <div className="space-y-4">
                {workExperience.map((exp, index) => (
                  <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{exp.title}</CardTitle>
                          <CardDescription className="text-base font-medium text-primary">
                            {exp.company}
                          </CardDescription>
                        </div>
                        <span className="text-sm text-muted-foreground bg-secondary px-3 py-1 rounded-full">
                          {exp.period}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-4 text-sm leading-relaxed">{exp.description}</p>
                      {exp.achievements.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="font-semibold text-sm">Key Achievements:</h4>
                          <ul className="list-disc list-inside space-y-1 text-muted-foreground text-sm">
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
            <section>
              <div className="flex items-center gap-3 mb-6">
                <GraduationCap className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-bold">Education</h2>
              </div>
              
              <div className="space-y-4">
                {education.map((edu, index) => (
                  <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{edu.degree}</CardTitle>
                          <CardDescription className="text-base font-medium text-primary">
                            {edu.institution}
                          </CardDescription>
                        </div>
                        <span className="text-sm text-muted-foreground bg-secondary px-3 py-1 rounded-full">
                          {edu.period}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground text-sm">{edu.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            {/* Certificates */}
            <section>
              <div className="flex items-center gap-3 mb-6">
                <Award className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-bold">Certificates</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                {certificates.map((cert, index) => (
                  <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
                    <CardHeader>
                      <CardTitle className="text-base">{cert.name}</CardTitle>
                      <CardDescription className="text-primary">
                        {cert.issuer} • {cert.date}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground text-xs">{cert.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}
