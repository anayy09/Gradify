import React from 'react';
import {
  Box,
  Card,
  CardBody,
  VStack,
  HStack,
  Heading,
  Text,
  Badge,
  IconButton,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  useColorModeValue,
  Skeleton,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  Flex,
  Button,
  Input,
  Select
} from '@chakra-ui/react';
import { FiEdit, FiTrash2, FiMoreVertical, FiEye, FiCalendar, FiMapPin, FiBook } from 'react-icons/fi';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { courseService } from '../../services/course';
import type { Course } from '../../types';

interface CourseListProps {
  semester?: string;
  status?: string;
  onCreateCourse?: () => void;
  onEditCourse?: (course: Course) => void;
  onViewCourse?: (course: Course) => void;
}

const CourseList: React.FC<CourseListProps> = ({
  semester,
  status,
  onCreateCourse,
  onEditCourse,
  onViewCourse,
}) => {
  const queryClient = useQueryClient();
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const [search, setSearch] = React.useState('');
  const [selectedSemester, setSelectedSemester] = React.useState(semester || '');
  const [selectedYear, setSelectedYear] = React.useState('');

  const { data: coursesData, isLoading, error } = useQuery({
    queryKey: ['courses', { semester: selectedSemester, status, search, year: selectedYear }],
    queryFn: () => courseService.getCourses({ 
      page: 1, 
      limit: 20,
      semester: selectedSemester || undefined,
      status: status || undefined,
      search: search || undefined,
      year: selectedYear || undefined,
    }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => courseService.deleteCourse(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      toast.success('Course deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to delete course');
    },
  });

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      deleteMutation.mutate(id);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'enrolled':
        return 'blue';
      case 'completed':
        return 'green';
      case 'dropped':
        return 'red';
      case 'withdrawn':
        return 'orange';
      case 'in_progress':
        return 'yellow';
      default:
        return 'gray';
    }
  };

  const getGradeColor = (grade: string) => {
    if (!grade) return 'gray';
    if (grade.startsWith('A')) return 'green';
    if (grade.startsWith('B')) return 'blue';
    if (grade.startsWith('C')) return 'yellow';
    if (grade.startsWith('D')) return 'orange';
    if (grade.startsWith('F')) return 'red';
    return 'gray';
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear - 5 + i);

  if (isLoading) {
    return (
      <VStack spacing={4}>
        {[...Array(3)].map((_, i) => (
          <Card key={i} w="full" bg={cardBg}>
            <CardBody>
              <VStack spacing={3} align="stretch">
                <Skeleton height="24px" />
                <Skeleton height="16px" />
                <Skeleton height="16px" width="70%" />
              </VStack>
            </CardBody>
          </Card>
        ))}
      </VStack>
    );
  }

  if (error) {
    return (
      <Card bg={cardBg}>
        <CardBody>
          <Text color="red.500" textAlign="center">
            Failed to load courses. Please try again.
          </Text>
        </CardBody>
      </Card>
    );
  }

  const courses = coursesData?.data || [];

  return (
    <VStack spacing={6} align="stretch">
      {/* Filters */}
      <Card bg={cardBg}>
        <CardBody>
          <HStack spacing={4} wrap="wrap">
            <Box minW="200px">
              <Input
                placeholder="Search courses..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </Box>
            <Box minW="150px">
              <Select
                placeholder="All Semesters"
                value={selectedSemester}
                onChange={(e) => setSelectedSemester(e.target.value)}
              >
                <option value="Fall">Fall</option>
                <option value="Spring">Spring</option>
                <option value="Summer">Summer</option>
              </Select>
            </Box>
            <Box minW="120px">
              <Select
                placeholder="All Years"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
              >
                {years.map(year => (
                  <option key={year} value={year.toString()}>{year}</option>
                ))}
              </Select>
            </Box>
          </HStack>
        </CardBody>
      </Card>

      {/* Course Grid */}
      {courses.length === 0 ? (
        <Card bg={cardBg}>
          <CardBody>
            <VStack spacing={4} py={8}>
              <Text fontSize="lg" color="gray.500">
                No courses found
              </Text>
              {onCreateCourse && (
                <Button colorScheme="brand" onClick={onCreateCourse}>
                  Add Your First Course
                </Button>
              )}
            </VStack>
          </CardBody>
        </Card>
      ) : (
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
          {courses.map((course) => (
            <Card
              key={course.id}
              bg={cardBg}
              borderWidth={1}
              borderColor={borderColor}
              _hover={{ shadow: 'md' }}
              transition="all 0.2s"
            >
              <CardBody>
                <VStack spacing={4} align="stretch">
                  {/* Header */}
                  <Flex>
                    <VStack spacing={1} align="start" flex={1}>
                      <HStack>
                        <Text fontWeight="bold" fontSize="sm" color="brand.600">
                          {course.course_code}
                        </Text>
                        <Badge colorScheme={getStatusColor(course.status)} size="sm">
                          {course.status || 'enrolled'}
                        </Badge>
                      </HStack>
                      <Heading size="sm" noOfLines={2}>
                        {course.course_name}
                      </Heading>
                    </VStack>
                    <Menu>
                      <MenuButton
                        as={IconButton}
                        icon={<FiMoreVertical />}
                        variant="ghost"
                        size="sm"
                      />
                      <MenuList>
                        <MenuItem icon={<FiEye />} onClick={() => onViewCourse?.(course)}>
                          View Details
                        </MenuItem>
                        <MenuItem icon={<FiEdit />} onClick={() => onEditCourse?.(course)}>
                          Edit Course
                        </MenuItem>
                        <MenuItem 
                          icon={<FiTrash2 />} 
                          onClick={() => handleDelete(course.id)}
                          color="red.500"
                        >
                          Delete Course
                        </MenuItem>
                      </MenuList>
                    </Menu>
                  </Flex>

                  {/* Course Details */}
                  <VStack spacing={2} align="stretch">
                    {course.instructor && (
                      <HStack spacing={2}>
                        <FiBook size={14} />
                        <Text fontSize="sm" color="gray.600">
                          {course.instructor}
                        </Text>
                      </HStack>
                    )}
                    
                    <HStack spacing={2}>
                      <FiCalendar size={14} />
                      <Text fontSize="sm" color="gray.600">
                        {course.semester} {course.year} • {course.credits} credit{course.credits !== 1 ? 's' : ''}
                      </Text>
                    </HStack>

                    {course.location && (
                      <HStack spacing={2}>
                        <FiMapPin size={14} />
                        <Text fontSize="sm" color="gray.600">
                          {course.location}
                        </Text>
                      </HStack>
                    )}

                    {course.meeting_times && course.meeting_times.length > 0 && (
                      <Text fontSize="sm" color="gray.600">
                        {course.meeting_times.join(', ')}
                      </Text>
                    )}
                  </VStack>

                  {/* Grade/Progress */}
                  {course.grade && (
                    <HStack spacing={4}>
                      <Stat size="sm">
                        <StatLabel>Grade</StatLabel>
                        <StatNumber>
                          <Badge colorScheme={getGradeColor(course.grade)}>
                            {course.grade}
                          </Badge>
                        </StatNumber>
                      </Stat>
                      {course.gpa_points && (
                        <Stat size="sm">
                          <StatLabel>GPA Points</StatLabel>
                          <StatNumber fontSize="lg">
                            {course.gpa_points.toFixed(2)}
                          </StatNumber>
                        </Stat>
                      )}
                    </HStack>
                  )}
                </VStack>
              </CardBody>
            </Card>
          ))}
        </SimpleGrid>
      )}
    </VStack>
  );
};

export default CourseList;
