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
  Progress,
  Button,
  Input,
  Select,
  Flex,
  Tag,
  TagLabel,
  Wrap,
  WrapItem,
  Tooltip,
  Alert,
  AlertIcon,
} from '@chakra-ui/react';
import { FiEdit, FiTrash2, FiMoreVertical, FiEye, FiClock, FiCalendar, FiTarget, FiExternalLink } from 'react-icons/fi';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { format, isAfter, differenceInDays, parseISO } from 'date-fns';

import { assignmentService } from '../../services/assignment';
import type { Assignment } from '../../types';

interface AssignmentListProps {
  status?: string;
  courseId?: string;
  priority?: string;
  onCreateAssignment?: () => void;
  onEditAssignment?: (assignment: Assignment) => void;
  onViewAssignment?: (assignment: Assignment) => void;
}

const AssignmentList: React.FC<AssignmentListProps> = ({
  status,
  courseId,
  priority,
  onCreateAssignment,
  onEditAssignment,
  onViewAssignment,
}) => {
  const queryClient = useQueryClient();
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const [search, setSearch] = React.useState('');
  const [selectedStatus, setSelectedStatus] = React.useState(status || '');
  const [selectedPriority, setSelectedPriority] = React.useState(priority || '');
  const [showOverdue, setShowOverdue] = React.useState(false);

  const { data: assignmentsData, isLoading, error } = useQuery({
    queryKey: ['assignments', { 
      status: selectedStatus, 
      priority: selectedPriority, 
      course_id: courseId, 
      search, 
      overdue: showOverdue 
    }],
    queryFn: () => assignmentService.getAssignments({ 
      page: 1, 
      limit: 50,
      status: selectedStatus || undefined,
      priority: selectedPriority || undefined,
      course_id: courseId || undefined,
      search: search || undefined,
      overdue: showOverdue || undefined,
    }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => assignmentService.deleteAssignment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      toast.success('Assignment deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to delete assignment');
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => 
      assignmentService.updateAssignment(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      toast.success('Assignment status updated');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to update assignment');
    },
  });

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this assignment?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleStatusChange = (id: string, newStatus: string) => {
    updateStatusMutation.mutate({ id, status: newStatus });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'green';
      case 'submitted':
        return 'blue';
      case 'graded':
        return 'purple';
      case 'in_progress':
        return 'yellow';
      case 'todo':
        return 'gray';
      default:
        return 'gray';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'urgent':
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

  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'exam':
        return 'red';
      case 'project':
        return 'purple';
      case 'homework':
        return 'blue';
      case 'quiz':
        return 'orange';
      case 'paper':
        return 'green';
      case 'presentation':
        return 'pink';
      default:
        return 'gray';
    }
  };

  const isOverdue = (dueDate: string, status: string) => {
    if (['completed', 'submitted', 'graded'].includes(status.toLowerCase())) {
      return false;
    }
    return isAfter(new Date(), parseISO(dueDate));
  };

  const getDaysUntilDue = (dueDate: string) => {
    return differenceInDays(parseISO(dueDate), new Date());
  };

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
      <Alert status="error">
        <AlertIcon />
        Failed to load assignments. Please try again.
      </Alert>
    );
  }

  const assignments = assignmentsData?.data || [];
  const overdueAssignments = assignments.filter(a => isOverdue(a.due_date, a.status));

  return (
    <VStack spacing={6} align="stretch">
      {/* Filters */}
      <Card bg={cardBg}>
        <CardBody>
          <VStack spacing={4}>
            <HStack spacing={4} wrap="wrap" w="full">
              <Box minW="200px">
                <Input
                  placeholder="Search assignments..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </Box>
              <Box minW="150px">
                <Select
                  placeholder="All Statuses"
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="submitted">Submitted</option>
                  <option value="graded">Graded</option>
                </Select>
              </Box>
              <Box minW="120px">
                <Select
                  placeholder="All Priorities"
                  value={selectedPriority}
                  onChange={(e) => setSelectedPriority(e.target.value)}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </Select>
              </Box>
              <Button
                variant={showOverdue ? "solid" : "outline"}
                colorScheme="red"
                size="sm"
                onClick={() => setShowOverdue(!showOverdue)}
              >
                Overdue ({overdueAssignments.length})
              </Button>
            </HStack>
          </VStack>
        </CardBody>
      </Card>

      {/* Overdue Alert */}
      {overdueAssignments.length > 0 && !showOverdue && (
        <Alert status="warning">
          <AlertIcon />
          You have {overdueAssignments.length} overdue assignment{overdueAssignments.length > 1 ? 's' : ''}
        </Alert>
      )}

      {/* Assignment List */}
      {assignments.length === 0 ? (
        <Card bg={cardBg}>
          <CardBody>
            <VStack spacing={4} py={8}>
              <Text fontSize="lg" color="gray.500">
                No assignments found
              </Text>
              {onCreateAssignment && (
                <Button colorScheme="brand" onClick={onCreateAssignment}>
                  Add Your First Assignment
                </Button>
              )}
            </VStack>
          </CardBody>
        </Card>
      ) : (
        <VStack spacing={4} align="stretch">
          {assignments.map((assignment) => (
            <Card
              key={assignment.id}
              bg={cardBg}
              borderWidth={1}
              borderColor={isOverdue(assignment.due_date, assignment.status) ? 'red.300' : borderColor}
              borderLeftWidth={isOverdue(assignment.due_date, assignment.status) ? '4px' : '1px'}
              _hover={{ shadow: 'md' }}
              transition="all 0.2s"
            >
              <CardBody>
                <VStack spacing={4} align="stretch">
                  {/* Header */}
                  <Flex align="start">
                    <VStack spacing={2} align="start" flex={1}>
                      <HStack spacing={2} wrap="wrap">
                        <Badge colorScheme={getTypeColor(assignment.type)}>
                          {assignment.type}
                        </Badge>
                        <Badge colorScheme={getPriorityColor(assignment.priority)}>
                          {assignment.priority}
                        </Badge>
                        <Badge colorScheme={getStatusColor(assignment.status)}>
                          {assignment.status.replace('_', ' ')}
                        </Badge>
                        {assignment.course && (
                          <Badge variant="outline">
                            {assignment.course.course_code}
                          </Badge>
                        )}
                      </HStack>
                      <Heading size="md">{assignment.title}</Heading>
                      {assignment.description && (
                        <Text fontSize="sm" color="gray.600" noOfLines={2}>
                          {assignment.description}
                        </Text>
                      )}
                    </VStack>
                    <Menu>
                      <MenuButton
                        as={IconButton}
                        icon={<FiMoreVertical />}
                        variant="ghost"
                        size="sm"
                      />
                      <MenuList>
                        <MenuItem icon={<FiEye />} onClick={() => onViewAssignment?.(assignment)}>
                          View Details
                        </MenuItem>
                        <MenuItem icon={<FiEdit />} onClick={() => onEditAssignment?.(assignment)}>
                          Edit Assignment
                        </MenuItem>
                        <MenuItem 
                          icon={<FiTrash2 />} 
                          onClick={() => handleDelete(assignment.id)}
                          color="red.500"
                        >
                          Delete Assignment
                        </MenuItem>
                      </MenuList>
                    </Menu>
                  </Flex>

                  {/* Assignment Details */}
                  <VStack spacing={3} align="stretch">
                    {/* Due Date and Time Info */}
                    <HStack spacing={4} wrap="wrap">
                      <HStack spacing={2}>
                        <FiCalendar />
                        <Text fontSize="sm" fontWeight="medium">
                          Due: {format(parseISO(assignment.due_date), 'PPP p')}
                        </Text>
                        {isOverdue(assignment.due_date, assignment.status) && (
                          <Badge colorScheme="red">Overdue</Badge>
                        )}
                        {!isOverdue(assignment.due_date, assignment.status) && (
                          <Text fontSize="sm" color="gray.500">
                            ({getDaysUntilDue(assignment.due_date)} days left)
                          </Text>
                        )}
                      </HStack>
                      
                      {assignment.estimated_hours && assignment.estimated_hours > 0 && (
                        <HStack spacing={2}>
                          <FiClock />
                          <Text fontSize="sm">
                            {assignment.actual_hours}/{assignment.estimated_hours}h
                          </Text>
                        </HStack>
                      )}

                      {assignment.max_points && assignment.max_points > 0 && (
                        <HStack spacing={2}>
                          <FiTarget />
                          <Text fontSize="sm">
                            {assignment.earned_points || 0}/{assignment.max_points} pts
                          </Text>
                        </HStack>
                      )}
                    </HStack>

                    {/* Progress Bar */}
                    {assignment.progress > 0 && (
                      <Box>
                        <HStack justify="space-between" mb={1}>
                          <Text fontSize="sm" fontWeight="medium">Progress</Text>
                          <Text fontSize="sm" color="gray.600">{assignment.progress}%</Text>
                        </HStack>
                        <Progress 
                          value={assignment.progress} 
                          colorScheme={assignment.progress === 100 ? "green" : "blue"}
                          size="sm"
                        />
                      </Box>
                    )}

                    {/* Tags */}
                    {assignment.tags && assignment.tags.length > 0 && (
                      <Wrap>
                        {assignment.tags.map((tag, index) => (
                          <WrapItem key={index}>
                            <Tag size="sm" variant="subtle">
                              <TagLabel>{tag}</TagLabel>
                            </Tag>
                          </WrapItem>
                        ))}
                      </Wrap>
                    )}

                    {/* Quick Actions */}
                    <HStack spacing={2}>
                      {assignment.status === 'todo' && (
                        <Button
                          size="xs"
                          colorScheme="blue"
                          onClick={() => handleStatusChange(assignment.id, 'in_progress')}
                        >
                          Start Working
                        </Button>
                      )}
                      {assignment.status === 'in_progress' && (
                        <Button
                          size="xs"
                          colorScheme="green"
                          onClick={() => handleStatusChange(assignment.id, 'completed')}
                        >
                          Mark Complete
                        </Button>
                      )}
                      {assignment.submission_url && (
                        <Tooltip label="View Submission">
                          <IconButton
                            aria-label="View submission"
                            size="xs"
                            variant="outline"
                            icon={<FiExternalLink />}
                            onClick={() => window.open(assignment.submission_url, '_blank')}
                          />
                        </Tooltip>
                      )}
                    </HStack>
                  </VStack>
                </VStack>
              </CardBody>
            </Card>
          ))}
        </VStack>
      )}
    </VStack>
  );
};

export default AssignmentList;
