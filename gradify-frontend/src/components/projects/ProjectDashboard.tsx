import React, { Suspense } from 'react';
import {
  Box,
  Grid,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  StatArrow,
  Card,
  CardHeader,
  CardBody,
  Heading,
  Text,
  VStack,
  HStack,
  Badge,
  Button,
  useColorModeValue,
  Wrap,
  WrapItem,
  SimpleGrid,
  Icon,
  Flex,
} from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import {
  FiFolder,
  FiStar,
  FiGitBranch,
  FiTrendingUp,
  FiCode,
  FiTarget,
  FiCalendar,
  FiActivity,
} from 'react-icons/fi';
import { projectService } from '../../services/project';
import type { Project, ProjectMilestone } from '../../types';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { format, parseISO } from 'date-fns';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];


const ProjectList = React.lazy(() => import('./ProjectList'));
const ProjectForm = React.lazy(() => import('./ProjectForm'));

const ProjectDashboard: React.FC = () => {
  const [showProjectList, setShowProjectList] = React.useState(false);
  const [showProjectForm, setShowProjectForm] = React.useState(false);

  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  const {
    data: stats,
    isLoading: statsLoading,
    error: statsError,
  } = useQuery({
    queryKey: ['projectStats'],
    queryFn: () => projectService.getProjectStats(),
  });

  const { data: featuredProjects } = useQuery({
    queryKey: ['featuredProjects'],
    queryFn: () => projectService.getFeaturedProjects(),
  });

  // Transform data for charts
  const categoryData = stats?.projects_by_category
    ? Object.entries(stats.projects_by_category).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
      }))
    : [];

  const statusData = stats?.projects_by_status
    ? Object.entries(stats.projects_by_status).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1).replace('_', ' '),
        value,
      }))
    : [];

  const technologyData = stats?.top_technologies?.slice(0, 8) || [];

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'green';
      case 'active':
        return 'blue';
      case 'planning':
        return 'purple';
      case 'on_hold':
        return 'orange';
      case 'cancelled':
        return 'red';
      default:
        return 'gray';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'critical':
        return 'red';
      case 'high':
        return 'orange';
      case 'medium':
        return 'yellow';
      case 'low':
        return 'green';
      default:
        return 'gray';
    }
  };

  if (statsLoading) {
    return (
      <Box p={6}>
        <Text>Loading project statistics...</Text>
      </Box>
    );
  }

  if (statsError) {
    return (
      <Box p={6}>
        <Text color="red.500">Error loading project statistics</Text>
      </Box>
    );
  }


  if (showProjectList) {
    return (
      <Suspense fallback={<div>Loading projects...</div>}>
        <ProjectList onEditProject={() => {}} onCreateProject={() => setShowProjectForm(true)} />
      </Suspense>
    );
  }

  if (showProjectForm) {
    return (
      <Suspense fallback={<div>Loading project form...</div>}>
        <ProjectForm onSuccess={() => setShowProjectForm(false)} onCancel={() => setShowProjectForm(false)} />
      </Suspense>
    );
  }

  return (
    <Box p={6} maxW="container.xl" mx="auto">
      <VStack spacing={6} align="stretch">
        {/* Header */}
        <Flex justify="space-between" align="center">
          <Heading size="lg" color="blue.500">
            Project Portfolio
          </Heading>
          <HStack>
            <Button onClick={() => setShowProjectList(true)} variant="outline">
              View All Projects
            </Button>
            <Button onClick={() => setShowProjectForm(true)} colorScheme="blue">
              New Project
            </Button>
          </HStack>
        </Flex>

        {/* Stats Overview */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
          <Card bg={cardBg} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Total Projects</StatLabel>
                <StatNumber>{stats?.total_projects || 0}</StatNumber>
                <StatHelpText>
                  <StatArrow type="increase" />
                  {stats?.projects_this_month || 0} this month
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={cardBg} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Active Projects</StatLabel>
                <StatNumber>{stats?.active_projects || 0}</StatNumber>
                <StatHelpText>
                  {stats?.total_projects ? 
                    `${Math.round((stats.active_projects / stats.total_projects) * 100)}% of total` 
                    : '0% of total'
                  }
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={cardBg} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>Completion Rate</StatLabel>
                <StatNumber>{Math.round(stats?.completion_rate || 0)}%</StatNumber>
                <StatHelpText>
                  {stats?.completed_projects || 0} completed
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={cardBg} borderColor={borderColor}>
            <CardBody>
              <Stat>
                <StatLabel>GitHub Stars</StatLabel>
                <StatNumber>{stats?.total_stars || 0}</StatNumber>
                <StatHelpText>
                  {stats?.total_commits || 0} total commits
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </SimpleGrid>

        {/* Charts Section */}
        <Grid templateColumns={{ base: '1fr', lg: '1fr 1fr' }} gap={6}>
          {/* Projects by Category */}
          <Card bg={cardBg} borderColor={borderColor}>
            <CardHeader>
              <Heading size="md">Projects by Category</Heading>
            </CardHeader>
            <CardBody>
              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {categoryData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <Text color="gray.500" textAlign="center" py={8}>
                  No project data available
                </Text>
              )}
            </CardBody>
          </Card>

          {/* Projects by Status */}
          <Card bg={cardBg} borderColor={borderColor}>
            <CardHeader>
              <Heading size="md">Project Status Distribution</Heading>
            </CardHeader>
            <CardBody>
              {statusData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={statusData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#3182CE" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <Text color="gray.500" textAlign="center" py={8}>
                  No status data available
                </Text>
              )}
            </CardBody>
          </Card>
        </Grid>

        {/* Technology Trends */}
        <Card bg={cardBg} borderColor={borderColor}>
          <CardHeader>
            <Heading size="md">Top Technologies</Heading>
          </CardHeader>
          <CardBody>
            {technologyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={technologyData} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="technology" type="category" width={100} />
                  <Tooltip formatter={(value) => [value, 'Projects']} />
                  <Bar dataKey="count" fill="#00C49F" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Text color="gray.500" textAlign="center" py={8}>
                No technology data available
              </Text>
            )}
          </CardBody>
        </Card>

        {/* Featured Projects and Upcoming Milestones */}
        <Grid templateColumns={{ base: '1fr', lg: '1fr 1fr' }} gap={6}>
          {/* Featured Projects */}
          <Card bg={cardBg} borderColor={borderColor}>
            <CardHeader>
              <Flex justify="space-between" align="center">
                <Heading size="md">Featured Projects</Heading>
                <Icon as={FiStar} color="yellow.400" />
              </Flex>
            </CardHeader>
            <CardBody>
              <VStack spacing={4} align="stretch">
                {featuredProjects && featuredProjects.length > 0 ? (
                  featuredProjects.slice(0, 3).map((project: Project) => (
                    <Box
                      key={project.id}
                      p={4}
                      border="1px"
                      borderColor={borderColor}
                      borderRadius="md"
                    >
                      <VStack align="start" spacing={2}>
                        <HStack justify="space-between" w="full">
                          <Text fontWeight="semibold">{project.name}</Text>
                          <Badge colorScheme={getStatusColor(project.status)}>
                            {project.status}
                          </Badge>
                        </HStack>
                        <Text fontSize="sm" color="gray.600" noOfLines={2}>
                          {project.description}
                        </Text>
                        <Wrap>
                          {project.tech_stack?.slice(0, 3).map((tech) => (
                            <WrapItem key={tech}>
                              <Badge variant="outline" size="sm">
                                {tech}
                              </Badge>
                            </WrapItem>
                          ))}
                        </Wrap>
                        <HStack spacing={4} fontSize="sm" color="gray.500">
                          {project.stars > 0 && (
                            <HStack>
                              <Icon as={FiStar} />
                              <Text>{project.stars}</Text>
                            </HStack>
                          )}
                          {project.commit_count > 0 && (
                            <HStack>
                              <Icon as={FiGitBranch} />
                              <Text>{project.commit_count}</Text>
                            </HStack>
                          )}
                          {project.complexity_score && (
                            <HStack>
                              <Icon as={FiTrendingUp} />
                              <Text>{project.complexity_score}/10</Text>
                            </HStack>
                          )}
                        </HStack>
                      </VStack>
                    </Box>
                  ))
                ) : (
                  <Text color="gray.500" textAlign="center" py={4}>
                    No featured projects yet
                  </Text>
                )}
              </VStack>
            </CardBody>
          </Card>

          {/* Upcoming Milestones */}
          <Card bg={cardBg} borderColor={borderColor}>
            <CardHeader>
              <Flex justify="space-between" align="center">
                <Heading size="md">Upcoming Milestones</Heading>
                <Icon as={FiTarget} color="blue.400" />
              </Flex>
            </CardHeader>
            <CardBody>
              <VStack spacing={4} align="stretch">
                {stats?.upcoming_milestones && stats.upcoming_milestones.length > 0 ? (
                  stats.upcoming_milestones.slice(0, 4).map((milestone: ProjectMilestone) => (
                    <Box
                      key={milestone.id}
                      p={4}
                      border="1px"
                      borderColor={borderColor}
                      borderRadius="md"
                    >
                      <VStack align="start" spacing={2}>
                        <HStack justify="space-between" w="full">
                          <Text fontWeight="semibold" fontSize="sm">
                            {milestone.title}
                          </Text>
                          <Badge colorScheme={getPriorityColor(milestone.priority)} size="sm">
                            {milestone.priority}
                          </Badge>
                        </HStack>
                        <Text fontSize="xs" color="gray.600" noOfLines={1}>
                          {milestone.description}
                        </Text>
                        {milestone.due_date && (
                          <HStack fontSize="xs" color="gray.500">
                            <Icon as={FiCalendar} />
                            <Text>
                              Due {format(parseISO(milestone.due_date), 'MMM dd, yyyy')}
                            </Text>
                          </HStack>
                        )}
                        <HStack justify="space-between" w="full">
                          <Badge colorScheme={getStatusColor(milestone.status)} size="sm">
                            {milestone.status.replace('_', ' ')}
                          </Badge>
                          {milestone.estimated_hours && (
                            <Text fontSize="xs" color="gray.500">
                              {milestone.estimated_hours}h estimated
                            </Text>
                          )}
                        </HStack>
                      </VStack>
                    </Box>
                  ))
                ) : (
                  <Text color="gray.500" textAlign="center" py={4}>
                    No upcoming milestones
                  </Text>
                )}
              </VStack>
            </CardBody>
          </Card>
        </Grid>

        {/* Quick Stats Row */}
        <Card bg={cardBg} borderColor={borderColor}>
          <CardHeader>
            <Heading size="md">Quick Insights</Heading>
          </CardHeader>
          <CardBody>
            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
              <VStack>
                <Icon as={FiCode} size="lg" color="blue.400" />
                <Text fontWeight="semibold">Average Complexity</Text>
                <Text fontSize="2xl" fontWeight="bold">
                  {stats?.average_complexity ? `${stats.average_complexity.toFixed(1)}/10` : 'N/A'}
                </Text>
              </VStack>
              <VStack>
                <Icon as={FiActivity} size="lg" color="green.400" />
                <Text fontWeight="semibold">Total Commits</Text>
                <Text fontSize="2xl" fontWeight="bold">
                  {stats?.total_commits || 0}
                </Text>
              </VStack>
              <VStack>
                <Icon as={FiFolder} size="lg" color="purple.400" />
                <Text fontWeight="semibold">Technologies Used</Text>
                <Text fontSize="2xl" fontWeight="bold">
                  {stats?.top_technologies?.length || 0}
                </Text>
              </VStack>
            </SimpleGrid>
          </CardBody>
        </Card>
      </VStack>
    </Box>
  );
};

export default ProjectDashboard;
