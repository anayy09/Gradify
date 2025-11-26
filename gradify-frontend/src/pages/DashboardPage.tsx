import React from 'react';
import {
  Box,
  Container,
  VStack,
  Heading,
  Text,
  Button,
  HStack,
  Avatar,
  Card,
  CardBody,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  IconButton,
  Tab,
  TabList,
  Tabs,
} from '@chakra-ui/react';
import { FiLogOut, FiBook, FiClipboard, FiFolder, FiFileText} from 'react-icons/fi';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../store/authStore';
import { ResearchDashboard } from '../components/research';
import { CourseDashboard } from '../components/courses';
import { AssignmentDashboard } from '../components/assignments';
import ProjectDashboard from '../components/projects/ProjectDashboard';
import { courseService } from '../services/course';
import { assignmentService } from '../services/assignment';
import { researchService } from '../services/research';
import { projectService } from '../services/project';

const DashboardOverview: React.FC = () => {
  const { user } = useAuthStore();

  const { data: courseStats } = useQuery({
    queryKey: ['course-stats'],
    queryFn: () => courseService.getStats(),
  });

  const { data: assignmentStats } = useQuery({
    queryKey: ['assignment-stats'], 
    queryFn: () => assignmentService.getStats(),
  });

  const { data: researchStats } = useQuery({
    queryKey: ['research-stats'],
    queryFn: () => researchService.getStats(),
  });

  const { data: projectStats } = useQuery({
    queryKey: ['project-stats'],
    queryFn: () => projectService.getProjectStats(),
  });

  return (
    <VStack spacing={8} align="stretch">
      {/* Welcome Section */}
      <Box>
        <Heading size="xl" mb={2}>
          Welcome back, {user?.first_name}! 👋
        </Heading>
        <Text color="gray.600" fontSize="lg">
          Here's an overview of your academic progress and upcoming tasks.
        </Text>
      </Box>

      {/* Stats Grid */}
      <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
        <Card>
          <CardBody>
            <Stat>
              <StatLabel>Active Courses</StatLabel>
              <StatNumber>{courseStats?.enrolled_courses || 0}</StatNumber>
            </Stat>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <Stat>
              <StatLabel>Pending Assignments</StatLabel>
              <StatNumber>{assignmentStats?.pending_assignments || 0}</StatNumber>
            </Stat>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <Stat>
              <StatLabel>Active Projects</StatLabel>
              <StatNumber>{projectStats?.active_projects || 0}</StatNumber>
            </Stat>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <Stat>
              <StatLabel>Research Papers</StatLabel>
              <StatNumber>{researchStats?.total_papers || 0}</StatNumber>
            </Stat>
          </CardBody>
        </Card>
      </SimpleGrid>

      {/* Quick Actions */}
      <Card>
        <CardBody>
          <VStack spacing={4} align="stretch">
            <Heading size="md">Quick Actions</Heading>
            <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={4}>
              <Button leftIcon={<FiBook />} variant="outline" size="lg">
                Add Course
              </Button>
              <Button leftIcon={<FiClipboard />} variant="outline" size="lg">
                Create Assignment
              </Button>
              <Button leftIcon={<FiFolder />} variant="outline" size="lg">
                New Project
              </Button>
              <Button leftIcon={<FiFileText />} variant="outline" size="lg">
                Add Research Paper
              </Button>
            </SimpleGrid>
          </VStack>
        </CardBody>
      </Card>

      {/* Recent Activity Placeholder */}
      <Card>
        <CardBody>
          <VStack spacing={4} align="stretch">
            <Heading size="md">Recent Activity</Heading>
            <Text color="gray.500" textAlign="center" py={8}>
              No recent activity. Start by adding your courses and assignments!
            </Text>
          </VStack>
        </CardBody>
      </Card>
    </VStack>
  );
};

const DashboardPage: React.FC = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
  };

  const getActiveTab = () => {
    const path = location.pathname;
    if (path.includes('/research')) return 1;
    if (path.includes('/courses')) return 2;
    if (path.includes('/assignments')) return 3;
    if (path.includes('/projects')) return 4;
    if (path.includes('/time-tracking')) return 5;
    return 0;
  };

  const handleTabChange = (index: number) => {
    const routes = ['/dashboard', '/research', '/dashboard/courses', '/dashboard/assignments', '/projects', '/time-tracking'];
    navigate(routes[index]);
  };

  return (
    <Box minH="100vh" bg="gray.50">
      {/* Header */}
      <Box bg="white" borderBottom="1px" borderColor="gray.200" px={4} py={3}>
        <Container maxW="7xl">
          <HStack justify="space-between">
            <Heading size="lg" color="brand.600">
              Gradify
            </Heading>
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

      {/* Navigation Tabs */}
      <Box bg="white" borderBottom="1px" borderColor="gray.200">
        <Container maxW="7xl">
          <Tabs 
            index={getActiveTab()} 
            onChange={handleTabChange}
            colorScheme="brand"
            variant="line"
          >
            <TabList>
              <Tab>Overview</Tab>
              <Tab>Research</Tab>
              <Tab>Courses</Tab>
              <Tab>Assignments</Tab>
              <Tab>Projects</Tab>
              <Tab>Time Tracking</Tab>
            </TabList>
          </Tabs>
        </Container>
      </Box>

      {/* Main Content */}
      <Container maxW="7xl" py={8}>
        <Routes>
          <Route path="/" element={<DashboardOverview />} />
          <Route path="/research" element={<ResearchDashboard />} />
          <Route path="/courses" element={<CourseDashboard />} />
          <Route path="/assignments" element={<AssignmentDashboard />} />
          <Route path="/projects" element={<ProjectDashboard />} />
        </Routes>
      </Container>
    </Box>
  );
};

export default DashboardPage;
