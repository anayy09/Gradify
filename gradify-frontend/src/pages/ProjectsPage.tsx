import React, { useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  VStack,
  Heading,
  Text,
  HStack,
  Avatar,
  IconButton,
} from '@chakra-ui/react';
import { FiLogOut, FiArrowLeft } from 'react-icons/fi';
import { useAuthStore } from '../store/authStore';
import ProjectDashboard from '../components/projects/ProjectDashboard';
import ProjectList from '../components/projects/ProjectList';
import ProjectForm from '../components/projects/ProjectForm';
import type { Project } from '../types';

const ProjectsPage: React.FC = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  const handleCreateProject = () => {
    setEditingProject(null);
    navigate('/projects/new');
  };

  const handleEditProject = (project: Project) => {
    setEditingProject(project);
    navigate('/projects/edit');
  };

  const handleFormSuccess = () => {
    setEditingProject(null);
    navigate('/projects');
  };

  const handleFormCancel = () => {
    setEditingProject(null);
    navigate('/projects');
  };

  return (
    <Box minH="100vh" bg="gray.50">
      {/* Header */}
      <Box bg="white" borderBottom="1px" borderColor="gray.200" px={4} py={3}>
        <Container maxW="7xl">
          <HStack justify="space-between">
            <HStack spacing={4}>
              <IconButton
                aria-label="Back to Dashboard"
                icon={<FiArrowLeft />}
                variant="ghost"
                onClick={handleBackToDashboard}
              />
              <Heading size="lg" color="brand.600">
                Gradify - Projects
              </Heading>
            </HStack>
            <HStack spacing={4}>
              <HStack spacing={3}>
                <Avatar size="sm" name={`${user?.first_name} ${user?.last_name}`} />
                <VStack spacing={0} align="start">
                  <Text fontSize="sm" fontWeight="medium">
                    {user?.first_name} {user?.last_name}
                  </Text>
                  <Text fontSize="xs" color="gray.500">
                    {user?.email}
                  </Text>
                </VStack>
              </HStack>
              <IconButton
                aria-label="Logout"
                icon={<FiLogOut />}
                variant="ghost"
                onClick={handleLogout}
              />
            </HStack>
          </HStack>
        </Container>
      </Box>

      {/* Main Content */}
      <Container maxW="7xl" py={8}>
        <Routes>
          <Route 
            path="/" 
            element={<ProjectDashboard />} 
          />
          <Route 
            path="/list" 
            element={
              <ProjectList
                onEditProject={handleEditProject}
                onCreateProject={handleCreateProject}
              />
            } 
          />
          <Route 
            path="/new" 
            element={
              <ProjectForm
                onSuccess={handleFormSuccess}
                onCancel={handleFormCancel}
              />
            } 
          />
          <Route 
            path="/edit" 
            element={
              <ProjectForm
                project={editingProject || undefined}
                onSuccess={handleFormSuccess}
                onCancel={handleFormCancel}
              />
            } 
          />
        </Routes>
      </Container>
    </Box>
  );
};

export default ProjectsPage;
