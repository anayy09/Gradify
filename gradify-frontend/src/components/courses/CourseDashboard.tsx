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
} from '@chakra-ui/react';
import { FiPlus, FiTrendingUp, FiBook, FiCalendar, FiTarget, FiAward } from 'react-icons/fi';
import { useQuery } from '@tanstack/react-query';

import CourseList from './CourseList';
import CourseForm from './CourseForm';
import { courseService } from '../../services/course';
import type { Course } from '../../types';

const CourseDashboard: React.FC = () => {
  const cardBg = useColorModeValue('white', 'gray.800');
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedCourse, setSelectedCourse] = React.useState<Course | null>(null);
  const [formMode, setFormMode] = React.useState<'create' | 'edit'>('create');

  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['course-stats'],
    queryFn: () => courseService.getStats(),
  });

  const { data: currentCoursesData, isLoading: currentLoading } = useQuery({
    queryKey: ['current-courses'],
    queryFn: () => courseService.getCoursesByStatus(),
  });

  const handleCreateCourse = () => {
    setSelectedCourse(null);
    setFormMode('create');
    onOpen();
  };

  const handleEditCourse = (course: Course) => {
    setSelectedCourse(course);
    setFormMode('edit');
    onOpen();
  };

  const calculateGPA = (courses: Course[]) => {
    if (!courses || courses.length === 0) return 0;
    
    const completedCourses = courses.filter(c => 
      c.status === 'completed' && c.gpa_points !== undefined && c.gpa_points !== null
    );
    
    if (completedCourses.length === 0) return 0;
    
    const totalPoints = completedCourses.reduce((sum, course) => sum + (course.gpa_points || 0) * course.credits, 0);
    const totalCredits = completedCourses.reduce((sum, course) => sum + course.credits, 0);
    
    return totalCredits > 0 ? totalPoints / totalCredits : 0;
  };

  const stats = statsData || {
    total_courses: 0,
    completed_courses: 0,
    enrolled_courses: 0,
    total_credits: 0,
    completed_credits: 0,
    current_gpa: 0,
    courses_this_semester: 0,
  };

  const currentCourses = (currentCoursesData?.enrolled || []) as Course[];
  const currentGPA = calculateGPA(currentCourses);

  return (
    <VStack spacing={8} align="stretch">
      {/* Header */}
      <Flex>
        <VStack align="start" spacing={1}>
          <Heading size="lg">Course Management</Heading>
          <Text color="gray.600">
            Track your academic progress and manage your courses
          </Text>
        </VStack>
        <Spacer />
        <Button
          leftIcon={<FiPlus />}
          colorScheme="brand"
          onClick={handleCreateCourse}
        >
          Add Course
        </Button>
      </Flex>

      {/* Statistics Overview */}
      <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <HStack>
                <Box p={2} bg="blue.500" color="white" borderRadius="md">
                  <FiBook />
                </Box>
                <VStack align="start" spacing={0}>
                  <StatLabel fontSize="sm">Total Courses</StatLabel>
                  <StatNumber>
                    {statsLoading ? <Skeleton height="24px" width="40px" /> : stats.total_courses}
                  </StatNumber>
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
                  <FiAward />
                </Box>
                <VStack align="start" spacing={0}>
                  <StatLabel fontSize="sm">Completed</StatLabel>
                  <StatNumber>
                    {statsLoading ? <Skeleton height="24px" width="40px" /> : stats.completed_courses}
                  </StatNumber>
                  <StatHelpText>
                    {stats.total_courses > 0 ? 
                      `${Math.round((stats.completed_courses / stats.total_courses) * 100)}% complete` : 
                      '0% complete'
                    }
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
                  <FiTarget />
                </Box>
                <VStack align="start" spacing={0}>
                  <StatLabel fontSize="sm">Total Credits</StatLabel>
                  <StatNumber>
                    {statsLoading ? <Skeleton height="24px" width="40px" /> : stats.total_credits}
                  </StatNumber>
                  <StatHelpText>
                    {stats.completed_credits} completed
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
                  <FiTrendingUp />
                </Box>
                <VStack align="start" spacing={0}>
                  <StatLabel fontSize="sm">Overall GPA</StatLabel>
                  <StatNumber>
                    {statsLoading ? <Skeleton height="24px" width="40px" /> : stats.current_gpa?.toFixed(2) || '0.00'}
                  </StatNumber>
                  <StatHelpText>
                    Current: {currentGPA.toFixed(2)}
                  </StatHelpText>
                </VStack>
              </HStack>
            </Stat>
          </CardBody>
        </Card>
      </SimpleGrid>

      {/* Progress Overview */}
      <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
        <Card bg={cardBg}>
          <CardHeader>
            <Heading size="md">Academic Progress</Heading>
          </CardHeader>
          <CardBody>
            <VStack spacing={4} align="stretch">
              <Box>
                <HStack justify="space-between" mb={2}>
                  <Text fontSize="sm" fontWeight="medium">Course Completion</Text>
                  <Text fontSize="sm" color="gray.600">
                    {stats.completed_courses}/{stats.total_courses}
                  </Text>
                </HStack>
                <Progress
                  value={stats.total_courses > 0 ? (stats.completed_courses / stats.total_courses) * 100 : 0}
                  colorScheme="green"
                  size="md"
                />
              </Box>
              
              <Box>
                <HStack justify="space-between" mb={2}>
                  <Text fontSize="sm" fontWeight="medium">Credit Hours</Text>
                  <Text fontSize="sm" color="gray.600">
                    {stats.completed_credits}/{stats.total_credits}
                  </Text>
                </HStack>
                <Progress
                  value={stats.total_credits > 0 ? (stats.completed_credits / stats.total_credits) * 100 : 0}
                  colorScheme="blue"
                  size="md"
                />
              </Box>

              <Box>
                <HStack justify="space-between" mb={2}>
                  <Text fontSize="sm" fontWeight="medium">GPA Target (3.5)</Text>
                  <Text fontSize="sm" color="gray.600">
                    {Math.min(stats.current_gpa || 0, 3.5).toFixed(1)}/3.5
                  </Text>
                </HStack>
                <Progress
                  value={Math.min(((stats.current_gpa || 0) / 3.5) * 100, 100)}
                  colorScheme="purple"
                  size="md"
                />
              </Box>
            </VStack>
          </CardBody>
        </Card>

        <Card bg={cardBg}>
          <CardHeader>
            <Heading size="md">Current Semester</Heading>
          </CardHeader>
          <CardBody>
            {currentLoading ? (
              <VStack spacing={3}>
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} height="40px" />
                ))}
              </VStack>
            ) : currentCourses.length === 0 ? (
              <VStack spacing={4} py={4}>
                <Text color="gray.500">No enrolled courses</Text>
                <Button size="sm" colorScheme="brand" onClick={handleCreateCourse}>
                  Add Course
                </Button>
              </VStack>
            ) : (
              <VStack spacing={3} align="stretch">
                {currentCourses.slice(0, 5).map((course) => (
                  <HStack key={course.id} justify="space-between">
                    <VStack align="start" spacing={0}>
                      <Text fontWeight="medium" fontSize="sm">
                        {course.course_code}
                      </Text>
                      <Text fontSize="xs" color="gray.600" noOfLines={1}>
                        {course.course_name}
                      </Text>
                    </VStack>
                    <VStack align="end" spacing={0}>
                      <Badge size="sm" colorScheme="blue">
                        {course.credits} credits
                      </Badge>
                      {course.grade && (
                        <Text fontSize="xs" color="gray.600">
                          {course.grade}
                        </Text>
                      )}
                    </VStack>
                  </HStack>
                ))}
                {currentCourses.length > 5 && (
                  <Text fontSize="sm" color="gray.500" textAlign="center">
                    +{currentCourses.length - 5} more courses
                  </Text>
                )}
              </VStack>
            )}
          </CardBody>
        </Card>
      </SimpleGrid>

      {/* Course Management Tabs */}
      <Card bg={cardBg}>
        <CardBody>
          <Tabs colorScheme="brand">
            <TabList>
              <Tab>
                <HStack spacing={2}>
                  <FiCalendar />
                  <Text>Current Semester</Text>
                </HStack>
              </Tab>
              <Tab>
                <HStack spacing={2}>
                  <FiBook />
                  <Text>All Courses</Text>
                </HStack>
              </Tab>
              <Tab>
                <HStack spacing={2}>
                  <FiAward />
                  <Text>Completed</Text>
                </HStack>
              </Tab>
            </TabList>

            <TabPanels>
              <TabPanel px={0}>
                <CourseList
                  status="enrolled"
                  onCreateCourse={handleCreateCourse}
                  onEditCourse={handleEditCourse}
                />
              </TabPanel>
              
              <TabPanel px={0}>
                <CourseList
                  onCreateCourse={handleCreateCourse}
                  onEditCourse={handleEditCourse}
                />
              </TabPanel>
              
              <TabPanel px={0}>
                <CourseList
                  status="completed"
                  onCreateCourse={handleCreateCourse}
                  onEditCourse={handleEditCourse}
                />
              </TabPanel>
            </TabPanels>
          </Tabs>
        </CardBody>
      </Card>

      {/* Course Form Modal */}
      <CourseForm
        isOpen={isOpen}
        onClose={onClose}
        course={selectedCourse}
        mode={formMode}
      />
    </VStack>
  );
};

export default CourseDashboard;
