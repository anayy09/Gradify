import React from 'react';
import {
  Box,
  Card,
  CardBody,
  CardHeader,
  VStack,
  HStack,
  Heading,
  Text,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  SimpleGrid,
  Badge,
  Progress,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Button,
  useColorModeValue,
  Skeleton,
  Flex,
  Spacer,
  useDisclosure,
  Alert,
  AlertIcon,
  CircularProgress,
  CircularProgressLabel,
} from '@chakra-ui/react';
import { FiPlus, FiClock, FiTarget, FiCalendar, FiAlertTriangle, FiCheckCircle } from 'react-icons/fi';
import { useQuery } from '@tanstack/react-query';
import { format, parseISO, differenceInDays } from 'date-fns';

import AssignmentList from './AssignmentList';
import AssignmentForm from './AssignmentForm';
import { assignmentService } from '../../services/assignment';
import type { Assignment } from '../../types';

const AssignmentDashboard: React.FC = () => {
  const cardBg = useColorModeValue('white', 'gray.800');
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedAssignment, setSelectedAssignment] = React.useState<Assignment | null>(null);
  const [formMode, setFormMode] = React.useState<'create' | 'edit'>('create');

  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['assignment-stats'],
    queryFn: () => assignmentService.getStats(),
  });

  const { data: upcomingData, isLoading: upcomingLoading } = useQuery({
    queryKey: ['upcoming-assignments'],
    queryFn: () => assignmentService.getAssignments({ 
      upcoming: 7, 
      limit: 10,
      status: 'todo,in_progress' 
    }),
  });

  const { data: overdueData } = useQuery({
    queryKey: ['overdue-assignments'],
    queryFn: () => assignmentService.getAssignments({ 
      overdue: true, 
      limit: 10 
    }),
  });

  const handleCreateAssignment = () => {
    setSelectedAssignment(null);
    setFormMode('create');
    onOpen();
  };

  const handleEditAssignment = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setFormMode('edit');
    onOpen();
  };

  const getUrgencyColor = (dueDate: string) => {
    const days = differenceInDays(parseISO(dueDate), new Date());
    if (days < 0) return 'red';
    if (days <= 1) return 'orange';
    if (days <= 3) return 'yellow';
    return 'green';
  };

  const getEfficiencyPercentage = (estimated: number, actual: number) => {
    if (estimated === 0) return 100;
    return Math.round((estimated / Math.max(actual, 1)) * 100);
  };

  const stats = statsData || {
    total_assignments: 0,
    completed_assignments: 0,
    pending_assignments: 0,
    overdue_assignments: 0,
    upcoming_assignments: 0,
    average_progress: 0,
    total_estimated_hours: 0,
    total_actual_hours: 0,
  };

  const upcomingAssignments = upcomingData?.data || [];
  const overdueAssignments = overdueData?.data || [];
  const efficiency = getEfficiencyPercentage(stats.total_estimated_hours, stats.total_actual_hours);

  return (
    <VStack spacing={8} align="stretch">
      {/* Header */}
      <Flex>
        <VStack align="start" spacing={1}>
          <Heading size="lg">Assignment Tracker</Heading>
          <Text color="gray.600">
            Manage your assignments and track your academic progress
          </Text>
        </VStack>
        <Spacer />
        <Button
          leftIcon={<FiPlus />}
          colorScheme="brand"
          onClick={handleCreateAssignment}
        >
          Add Assignment
        </Button>
      </Flex>

      {/* Statistics Overview */}
      <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <HStack>
                <Box p={2} bg="blue.500" color="white" borderRadius="md">
                  <FiTarget />
                </Box>
                <VStack align="start" spacing={0}>
                  <StatLabel fontSize="sm">Total Assignments</StatLabel>
                  <StatNumber>
                    {statsLoading ? <Skeleton height="24px" width="40px" /> : stats.total_assignments}
                  </StatNumber>
                  <StatHelpText>
                    {stats.completed_assignments} completed
                  </StatHelpText>
                </VStack>
              </HStack>
            </Stat>
          </CardBody>
        </Card>

        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <HStack>
                <Box p={2} bg="green.500" color="white" borderRadius="md">
                  <FiCheckCircle />
                </Box>
                <VStack align="start" spacing={0}>
                  <StatLabel fontSize="sm">Completion Rate</StatLabel>
                  <StatNumber>
                    {statsLoading ? <Skeleton height="24px" width="40px" /> : 
                      `${stats.total_assignments > 0 ? Math.round((stats.completed_assignments / stats.total_assignments) * 100) : 0}%`
                    }
                  </StatNumber>
                  <StatHelpText>
                    {stats.pending_assignments} pending
                  </StatHelpText>
                </VStack>
              </HStack>
            </Stat>
          </CardBody>
        </Card>

        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <HStack>
                <Box p={2} bg="orange.500" color="white" borderRadius="md">
                  <FiAlertTriangle />
                </Box>
                <VStack align="start" spacing={0}>
                  <StatLabel fontSize="sm">Overdue</StatLabel>
                  <StatNumber>
                    {statsLoading ? <Skeleton height="24px" width="40px" /> : stats.overdue_assignments}
                  </StatNumber>
                  <StatHelpText>
                    {stats.upcoming_assignments} upcoming
                  </StatHelpText>
                </VStack>
              </HStack>
            </Stat>
          </CardBody>
        </Card>

        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <HStack>
                <Box p={2} bg="purple.500" color="white" borderRadius="md">
                  <FiClock />
                </Box>
                <VStack align="start" spacing={0}>
                  <StatLabel fontSize="sm">Time Efficiency</StatLabel>
                  <StatNumber>
                    {statsLoading ? <Skeleton height="24px" width="40px" /> : `${efficiency}%`}
                  </StatNumber>
                  <StatHelpText>
                    {stats.total_actual_hours}h actual vs {stats.total_estimated_hours}h estimated
                  </StatHelpText>
                </VStack>
              </HStack>
            </Stat>
          </CardBody>
        </Card>
      </SimpleGrid>

      {/* Alert for Overdue Assignments */}
      {overdueAssignments.length > 0 && (
        <Alert status="warning">
          <AlertIcon />
          <Box>
            <Text fontWeight="bold">
              You have {overdueAssignments.length} overdue assignment{overdueAssignments.length > 1 ? 's' : ''}
            </Text>
            <Text fontSize="sm">
              Review your overdue assignments and update their status.
            </Text>
          </Box>
        </Alert>
      )}

      {/* Dashboard Widgets */}
      <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
        {/* Progress Overview */}
        <Card bg={cardBg}>
          <CardHeader>
            <Heading size="md">Overall Progress</Heading>
          </CardHeader>
          <CardBody>
            <VStack spacing={4} align="center">
              <CircularProgress
                value={stats.average_progress}
                size="120px"
                color="blue.400"
                thickness="8px"
              >
                <CircularProgressLabel fontSize="lg" fontWeight="bold">
                  {Math.round(stats.average_progress)}%
                </CircularProgressLabel>
              </CircularProgress>
              <Text textAlign="center" color="gray.600">
                Average progress across all assignments
              </Text>
              
              <VStack spacing={2} w="full">
                <Box w="full">
                  <HStack justify="space-between" mb={1}>
                    <Text fontSize="sm" fontWeight="medium">Assignments Progress</Text>
                    <Text fontSize="sm" color="gray.600">
                      {stats.completed_assignments}/{stats.total_assignments}
                    </Text>
                  </HStack>
                  <Progress
                    value={stats.total_assignments > 0 ? (stats.completed_assignments / stats.total_assignments) * 100 : 0}
                    colorScheme="green"
                    size="md"
                  />
                </Box>
              </VStack>
            </VStack>
          </CardBody>
        </Card>

        {/* Upcoming Assignments */}
        <Card bg={cardBg}>
          <CardHeader>
            <Heading size="md">Upcoming Deadlines</Heading>
          </CardHeader>
          <CardBody>
            {upcomingLoading ? (
              <VStack spacing={3}>
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} height="40px" />
                ))}
              </VStack>
            ) : upcomingAssignments.length === 0 ? (
              <VStack spacing={4} py={4}>
                <Text color="gray.500">No upcoming assignments</Text>
                <Button size="sm" colorScheme="brand" onClick={handleCreateAssignment}>
                  Add Assignment
                </Button>
              </VStack>
            ) : (
              <VStack spacing={3} align="stretch">
                {upcomingAssignments.slice(0, 5).map((assignment) => (
                  <HStack key={assignment.id} justify="space-between" p={3} borderRadius="md" bg="gray.50" _dark={{ bg: 'gray.700' }}>
                    <VStack align="start" spacing={0}>
                      <Text fontWeight="medium" fontSize="sm" noOfLines={1}>
                        {assignment.title}
                      </Text>
                      <HStack spacing={2}>
                        <Text fontSize="xs" color="gray.600">
                          {format(parseISO(assignment.due_date), 'MMM d, h:mm a')}
                        </Text>
                        {assignment.course && (
                          <Badge size="xs" variant="outline">
                            {assignment.course.course_code}
                          </Badge>
                        )}
                      </HStack>
                    </VStack>
                    <VStack align="end" spacing={0}>
                      <Badge size="sm" colorScheme={getUrgencyColor(assignment.due_date)}>
                        {differenceInDays(parseISO(assignment.due_date), new Date())} days
                      </Badge>
                      {assignment.progress > 0 && (
                        <Text fontSize="xs" color="gray.600">
                          {assignment.progress}% done
                        </Text>
                      )}
                    </VStack>
                  </HStack>
                ))}
                {upcomingAssignments.length > 5 && (
                  <Text fontSize="sm" color="gray.500" textAlign="center">
                    +{upcomingAssignments.length - 5} more assignments
                  </Text>
                )}
              </VStack>
            )}
          </CardBody>
        </Card>
      </SimpleGrid>

      {/* Assignment Management Tabs */}
      <Card bg={cardBg}>
        <CardBody>
          <Tabs colorScheme="brand">
            <TabList>
              <Tab>
                <HStack spacing={2}>
                  <FiCalendar />
                  <Text>All Assignments</Text>
                </HStack>
              </Tab>
              <Tab>
                <HStack spacing={2}>
                  <FiClock />
                  <Text>In Progress</Text>
                </HStack>
              </Tab>
              <Tab>
                <HStack spacing={2}>
                  <FiAlertTriangle />
                  <Text>Overdue ({overdueAssignments.length})</Text>
                </HStack>
              </Tab>
              <Tab>
                <HStack spacing={2}>
                  <FiCheckCircle />
                  <Text>Completed</Text>
                </HStack>
              </Tab>
            </TabList>

            <TabPanels>
              <TabPanel px={0}>
                <AssignmentList
                  onCreateAssignment={handleCreateAssignment}
                  onEditAssignment={handleEditAssignment}
                />
              </TabPanel>
              
              <TabPanel px={0}>
                <AssignmentList
                  status="in_progress"
                  onCreateAssignment={handleCreateAssignment}
                  onEditAssignment={handleEditAssignment}
                />
              </TabPanel>
              
              <TabPanel px={0}>
                <AssignmentList
                  status="todo,in_progress"
                  onCreateAssignment={handleCreateAssignment}
                  onEditAssignment={handleEditAssignment}
                />
              </TabPanel>
              
              <TabPanel px={0}>
                <AssignmentList
                  status="completed,submitted,graded"
                  onCreateAssignment={handleCreateAssignment}
                  onEditAssignment={handleEditAssignment}
                />
              </TabPanel>
            </TabPanels>
          </Tabs>
        </CardBody>
      </Card>

      {/* Assignment Form Modal */}
      <AssignmentForm
        isOpen={isOpen}
        onClose={onClose}
        assignment={selectedAssignment}
        mode={formMode}
      />
    </VStack>
  );
};

export default AssignmentDashboard;
