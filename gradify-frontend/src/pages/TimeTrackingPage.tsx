import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Heading,
  Button,
  VStack,
  HStack,
  Card,
  CardHeader,
  CardBody,
  Text,
  Badge,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  IconButton,
  useToast,
  useColorModeValue,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  Select,
  Input,
  FormControl,
  FormLabel,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Progress,
  Alert,
  AlertIcon,
} from '@chakra-ui/react';
import {
  FiPlay,
  FiPause,
  FiClock,
  FiBarChart,
  FiCalendar,
  FiTarget,
  FiPlus,
  FiEdit,
  FiTrash2,
} from 'react-icons/fi';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { timeSessionService } from '../services/timeSession';
import type { TimeSession, CreateTimeSessionRequest } from '../types';
import { format, parseISO } from 'date-fns';

const TimeTrackingPage: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('week');
  const [activeTimer, setActiveTimer] = useState<TimeSession | null>(null);
  const [timerDuration, setTimerDuration] = useState(0);
  const { isOpen: isTimerOpen, onOpen: onTimerOpen, onClose: onTimerClose } = useDisclosure();
  const { isOpen: isSessionOpen, onOpen: onSessionOpen, onClose: onSessionClose } = useDisclosure();

  const toast = useToast();
  const queryClient = useQueryClient();
  const cardBg = useColorModeValue('white', 'gray.800');
  const bgColor = useColorModeValue('gray.50', 'gray.900');

  // Queries
  const { data: activeSession } = useQuery({
    queryKey: ['activeSession'],
    queryFn: timeSessionService.getActiveSession,
    refetchInterval: 1000, // Check every second
  });

  const { data: sessionsData, isLoading: sessionsLoading } = useQuery({
    queryKey: ['timeSessions'],
    queryFn: () => timeSessionService.getTimeSessions({ limit: 10 }),
  });

  const { data: timeStats } = useQuery({
    queryKey: ['timeStats', selectedPeriod],
    queryFn: () => timeSessionService.getTimeStats(selectedPeriod),
  });

  // Mutations
  const startTimerMutation = useMutation({
    mutationFn: timeSessionService.startTimer,
    onSuccess: (session) => {
      setActiveTimer(session);
      queryClient.invalidateQueries({ queryKey: ['activeSession'] });
      toast({
        title: 'Timer started',
        status: 'success',
        duration: 2000,
      });
      onTimerClose();
    },
  });

  const stopTimerMutation = useMutation({
    mutationFn: timeSessionService.stopTimeSession,
    onSuccess: () => {
      setActiveTimer(null);
      setTimerDuration(0);
      queryClient.invalidateQueries({ queryKey: ['activeSession'] });
      queryClient.invalidateQueries({ queryKey: ['timeSessions'] });
      queryClient.invalidateQueries({ queryKey: ['timeStats'] });
      toast({
        title: 'Timer stopped',
        status: 'success',
        duration: 2000,
      });
    },
  });

  // Effects
  useEffect(() => {
    if (activeSession?.active_session) {
      setActiveTimer(activeSession.active_session);
    } else {
      setActiveTimer(null);
      setTimerDuration(0);
    }
  }, [activeSession]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (activeTimer) {
      interval = setInterval(() => {
        const startTime = new Date(activeTimer.start_time);
        const now = new Date();
        const duration = Math.floor((now.getTime() - startTime.getTime()) / (1000 * 60));
        setTimerDuration(duration);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeTimer]);

  const handleStartTimer = (data: CreateTimeSessionRequest) => {
    startTimerMutation.mutate({
      task_type: data.task_type,
      description: data.description,
      project_id: data.project_id,
      course_id: data.course_id,
      assignment_id: data.assignment_id,
      research_paper_id: data.research_paper_id,
      tags: data.tags,
      notes: data.notes,
    });
  };

  const handleStopTimer = () => {
    if (activeTimer) {
      stopTimerMutation.mutate(activeTimer.id);
    }
  };

  return (
    <Box minH="100vh" bg={bgColor}>
      <Container maxW="container.xl" py={8}>
        <VStack spacing={6} align="stretch">
          {/* Header */}
          <HStack justify="space-between" align="center">
            <Heading size="lg" color="brand.700">
              Time Tracking
            </Heading>
            <HStack>
              <Button
                leftIcon={<FiPlus />}
                colorScheme="brand"
                onClick={onSessionOpen}
                variant="outline"
              >
                Manual Entry
              </Button>
              {activeTimer ? (
                <Button
                  leftIcon={<FiPause />}
                  colorScheme="red"
                  onClick={handleStopTimer}
                  isLoading={stopTimerMutation.isPending}
                >
                  Stop Timer
                </Button>
              ) : (
                <Button
                  leftIcon={<FiPlay />}
                  colorScheme="green"
                  onClick={onTimerOpen}
                >
                  Start Timer
                </Button>
              )}
            </HStack>
          </HStack>

          {/* Active Timer Display */}
          {activeTimer && (
            <Alert status="info" borderRadius="lg">
              <AlertIcon />
              <Box flex="1">
                <HStack justify="space-between">
                  <Box>
                    <Text fontWeight="bold">
                      {timeSessionService.getTaskTypes().find(t => t.value === activeTimer.task_type)?.label}
                    </Text>
                    <Text fontSize="sm">{activeTimer.description}</Text>
                  </Box>
                  <Badge colorScheme="green" fontSize="lg" p={2}>
                    {timeSessionService.formatDuration(timerDuration)}
                  </Badge>
                </HStack>
              </Box>
            </Alert>
          )}

          {/* Time Statistics */}
          <Card bg={cardBg}>
            <CardHeader>
              <HStack justify="space-between">
                <Heading size="md">Time Statistics</Heading>
                <Select
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value as 'week' | 'month' | 'year')}
                  width="auto"
                >
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                  <option value="year">This Year</option>
                </Select>
              </HStack>
            </CardHeader>
            <CardBody>
              {timeStats && (
                <SimpleGrid columns={{ base: 2, md: 4 }} spacing={6}>
                  <Stat>
                    <StatLabel>Total Hours</StatLabel>
                    <StatNumber>{timeStats.total_hours.toFixed(1)}h</StatNumber>
                    <StatHelpText>
                      <FiClock style={{ display: 'inline', marginRight: '4px' }} />
                      Tracked time
                    </StatHelpText>
                  </Stat>
                  <Stat>
                    <StatLabel>Sessions</StatLabel>
                    <StatNumber>{timeStats.total_sessions}</StatNumber>
                    <StatHelpText>
                      <FiBarChart style={{ display: 'inline', marginRight: '4px' }} />
                      Work sessions
                    </StatHelpText>
                  </Stat>
                  <Stat>
                    <StatLabel>Average Session</StatLabel>
                    <StatNumber>{timeSessionService.formatDuration(timeStats.average_session_length)}</StatNumber>
                    <StatHelpText>
                      <FiTarget style={{ display: 'inline', marginRight: '4px' }} />
                      Per session
                    </StatHelpText>
                  </Stat>
                  <Stat>
                    <StatLabel>Daily Average</StatLabel>
                    <StatNumber>
                      {(timeStats.total_hours / Object.keys(timeStats.daily_breakdown).length || 0).toFixed(1)}h
                    </StatNumber>
                    <StatHelpText>
                      <FiCalendar style={{ display: 'inline', marginRight: '4px' }} />
                      Per day
                    </StatHelpText>
                  </Stat>
                </SimpleGrid>
              )}
            </CardBody>
          </Card>

          {/* Activity Breakdown */}
          {timeStats && Object.keys(timeStats.activity_breakdown).length > 0 && (
            <Card bg={cardBg}>
              <CardHeader>
                <Heading size="md">Activity Breakdown</Heading>
              </CardHeader>
              <CardBody>
                <VStack spacing={4} align="stretch">
                  {Object.entries(timeStats.activity_breakdown).map(([activity, minutes]) => {
                    const percentage = (minutes / (timeStats.total_hours * 60)) * 100;
                    const taskType = timeSessionService.getTaskTypes().find(t => t.value === activity);
                    return (
                      <Box key={activity}>
                        <HStack justify="space-between" mb={2}>
                          <Text fontWeight="medium">{taskType?.label || activity}</Text>
                          <Text fontSize="sm">{timeSessionService.formatDuration(minutes)}</Text>
                        </HStack>
                        <Progress value={percentage} colorScheme="brand" />
                      </Box>
                    );
                  })}
                </VStack>
              </CardBody>
            </Card>
          )}

          {/* Recent Sessions */}
          <Card bg={cardBg}>
            <CardHeader>
              <Heading size="md">Recent Sessions</Heading>
            </CardHeader>
            <CardBody>
              {sessionsLoading ? (
                <Text>Loading...</Text>
              ) : sessionsData?.sessions && sessionsData.sessions.length > 0 ? (
                <Table variant="simple">
                  <Thead>
                    <Tr>
                      <Th>Task</Th>
                      <Th>Description</Th>
                      <Th>Start Time</Th>
                      <Th>Duration</Th>
                      <Th>Actions</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {sessionsData.sessions.map((session) => (
                      <Tr key={session.id}>
                        <Td>
                          <Badge colorScheme="brand">
                            {timeSessionService.getTaskTypes().find(t => t.value === session.task_type)?.label}
                          </Badge>
                        </Td>
                        <Td>
                          <Text noOfLines={1}>{session.description || 'No description'}</Text>
                        </Td>
                        <Td>
                          <Text fontSize="sm">
                            {format(parseISO(session.start_time), 'MMM dd, HH:mm')}
                          </Text>
                        </Td>
                        <Td>
                          {session.end_time ? (
                            <Text>
                              {timeSessionService.formatDuration(
                                timeSessionService.calculateDuration(session.start_time, session.end_time)
                              )}
                            </Text>
                          ) : (
                            <Badge colorScheme="green">Active</Badge>
                          )}
                        </Td>
                        <Td>
                          <HStack>
                            <IconButton
                              icon={<FiEdit />}
                              aria-label="Edit session"
                              size="sm"
                              variant="ghost"
                            />
                            <IconButton
                              icon={<FiTrash2 />}
                              aria-label="Delete session"
                              size="sm"
                              variant="ghost"
                              colorScheme="red"
                            />
                          </HStack>
                        </Td>
                      </Tr>
                    ))}
                  </Tbody>
                </Table>
              ) : (
                <Text color="gray.500" textAlign="center" py={8}>
                  No time sessions found. Start tracking your time!
                </Text>
              )}
            </CardBody>
          </Card>
        </VStack>
      </Container>

      {/* Start Timer Modal */}
      <TimerModal
        isOpen={isTimerOpen}
        onClose={onTimerClose}
        onStart={handleStartTimer}
        isLoading={startTimerMutation.isPending}
      />

      {/* Manual Session Entry Modal */}
      <SessionModal
        isOpen={isSessionOpen}
        onClose={onSessionClose}
      />
    </Box>
  );
};

// Timer Modal Component
interface TimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStart: (data: CreateTimeSessionRequest) => void;
  isLoading: boolean;
}

const TimerModal: React.FC<TimerModalProps> = ({ isOpen, onClose, onStart, isLoading }) => {
  const [taskType, setTaskType] = useState('');
  const [description, setDescription] = useState('');

  const handleStart = () => {
    if (!taskType) return;
    
    onStart({
      task_type: taskType,
      description: description || undefined,
      start_time: new Date().toISOString(),
    });
    
    setTaskType('');
    setDescription('');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Start Timer</ModalHeader>
        <ModalCloseButton />
        <ModalBody pb={6}>
          <VStack spacing={4}>
            <FormControl isRequired>
              <FormLabel>Task Type</FormLabel>
              <Select
                placeholder="Select task type"
                value={taskType}
                onChange={(e) => setTaskType(e.target.value)}
              >
                {timeSessionService.getTaskTypes().map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </Select>
            </FormControl>

            <FormControl>
              <FormLabel>Description</FormLabel>
              <Input
                placeholder="What are you working on?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </FormControl>

            <HStack spacing={3} w="full">
              <Button variant="ghost" onClick={onClose} flex={1}>
                Cancel
              </Button>
              <Button
                colorScheme="green"
                onClick={handleStart}
                isLoading={isLoading}
                isDisabled={!taskType}
                flex={1}
              >
                Start Timer
              </Button>
            </HStack>
          </VStack>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

// Session Modal Component
interface SessionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SessionModal: React.FC<SessionModalProps> = ({ isOpen, onClose }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Manual Time Entry</ModalHeader>
        <ModalCloseButton />
        <ModalBody pb={6}>
          <Text>Manual time entry form coming soon...</Text>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default TimeTrackingPage;
