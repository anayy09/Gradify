import React from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  VStack,
  HStack,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Input,
  Select,
  Textarea,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Button,
  Tag,
  TagLabel,
  TagCloseButton,
  Wrap,
  WrapItem,
  useColorModeValue,
  Progress,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  SliderThumb,
  Box,
} from '@chakra-ui/react';
import { useForm, Controller } from 'react-hook-form';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { assignmentService } from '../../services/assignment';
import { courseService } from '../../services/course';
import type { Assignment, CreateAssignmentRequest } from '../../types';

interface AssignmentFormProps {
  isOpen: boolean;
  onClose: () => void;
  assignment?: Assignment | null;
  mode?: 'create' | 'edit';
  defaultCourseId?: string;
}

interface FormData {
  course_id: string;
  title: string;
  description: string;
  type: string;
  priority: string;
  due_date: string;
  start_date: string;
  estimated_hours: number;
  actual_hours: number;
  status: string;
  progress: number;
  max_points: number;
  earned_points: number;
  grade: string;
  feedback: string;
  submission_url: string;
  attachment_urls: string[];
  external_links: string[];
  tags: string[];
  notes: string;
}

const AssignmentForm: React.FC<AssignmentFormProps> = ({
  isOpen,
  onClose,
  assignment,
  mode = 'create',
  defaultCourseId,
}) => {
  const queryClient = useQueryClient();
  const bgColor = useColorModeValue('white', 'gray.800');
  const [attachmentInput, setAttachmentInput] = React.useState('');
  const [linkInput, setLinkInput] = React.useState('');
  const [tagInput, setTagInput] = React.useState('');

  const { data: coursesData } = useQuery({
    queryKey: ['courses', { status: 'enrolled' }],
    queryFn: () => courseService.getCourses({ status: 'enrolled', limit: 100 }),
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
    reset,
    watch,
    setValue,
    getValues,
  } = useForm<FormData>({
    defaultValues: {
      course_id: defaultCourseId || '',
      title: '',
      description: '',
      type: 'homework',
      priority: 'medium',
      due_date: '',
      start_date: '',
      estimated_hours: 0,
      actual_hours: 0,
      status: 'todo',
      progress: 0,
      max_points: 0,
      earned_points: 0,
      grade: '',
      feedback: '',
      submission_url: '',
      attachment_urls: [],
      external_links: [],
      tags: [],
      notes: '',
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateAssignmentRequest) => assignmentService.createAssignment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      toast.success('Assignment created successfully');
      onClose();
      reset();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to create assignment');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateAssignmentRequest> }) =>
      assignmentService.updateAssignment(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      toast.success('Assignment updated successfully');
      onClose();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to update assignment');
    },
  });

  React.useEffect(() => {
    if (assignment && mode === 'edit') {
      reset({
        course_id: assignment.course_id || '',
        title: assignment.title,
        description: assignment.description || '',
        type: assignment.type,
        priority: assignment.priority,
        due_date: assignment.due_date.split('T')[0] + 'T' + assignment.due_date.split('T')[1].substring(0, 5),
        start_date: assignment.start_date ? 
          assignment.start_date.split('T')[0] + 'T' + assignment.start_date.split('T')[1].substring(0, 5) : '',
        estimated_hours: assignment.estimated_hours || 0,
        actual_hours: assignment.actual_hours || 0,
        status: assignment.status,
        progress: assignment.progress,
        max_points: assignment.max_points || 0,
        earned_points: assignment.earned_points || 0,
        grade: assignment.grade || '',
        feedback: assignment.feedback || '',
        submission_url: assignment.submission_url || '',
        attachment_urls: assignment.attachment_urls || [],
        external_links: assignment.external_links || [],
        tags: assignment.tags || [],
        notes: assignment.notes || '',
      });
    }
  }, [assignment, mode, reset]);

  const onSubmit = async (data: FormData) => {
    // Convert course_id to null if empty string, and ensure due_date/start_date are ISO strings or undefined
    const assignmentData: CreateAssignmentRequest = {
      course_id: data.course_id ? data.course_id : undefined,
      title: data.title,
      description: data.description || undefined,
      type: data.type,
      priority: data.priority,
      due_date: data.due_date ? new Date(data.due_date).toISOString() : '',
      start_date: data.start_date ? new Date(data.start_date).toISOString() : '',
      estimated_hours: data.estimated_hours || undefined,
      max_points: data.max_points || undefined,
      attachment_urls: data.attachment_urls.length > 0 ? data.attachment_urls : undefined,
      external_links: data.external_links.length > 0 ? data.external_links : undefined,
      tags: data.tags.length > 0 ? data.tags : undefined,
      notes: data.notes || undefined,
    };

    if (mode === 'edit' && assignment) {
      const updateData = {
        ...assignmentData,
        actual_hours: data.actual_hours,
        status: data.status,
        progress: data.progress,
        earned_points: data.earned_points || undefined,
        grade: data.grade || undefined,
        feedback: data.feedback || undefined,
        submission_url: data.submission_url || undefined,
      };
      updateMutation.mutate({ id: assignment.id, data: updateData });
    } else {
      createMutation.mutate(assignmentData);
    }
  };

  const addAttachment = () => {
    if (attachmentInput.trim()) {
      const currentUrls = getValues('attachment_urls');
      setValue('attachment_urls', [...currentUrls, attachmentInput.trim()]);
      setAttachmentInput('');
    }
  };

  const removeAttachment = (index: number) => {
    const currentUrls = getValues('attachment_urls');
    setValue('attachment_urls', currentUrls.filter((_, i) => i !== index));
  };

  const addLink = () => {
    if (linkInput.trim()) {
      const currentLinks = getValues('external_links');
      setValue('external_links', [...currentLinks, linkInput.trim()]);
      setLinkInput('');
    }
  };

  const removeLink = (index: number) => {
    const currentLinks = getValues('external_links');
    setValue('external_links', currentLinks.filter((_, i) => i !== index));
  };

  const addTag = () => {
    if (tagInput.trim()) {
      const currentTags = getValues('tags');
      setValue('tags', [...currentTags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const removeTag = (index: number) => {
    const currentTags = getValues('tags');
    setValue('tags', currentTags.filter((_, i) => i !== index));
  };

  const handleClose = () => {
    reset();
    setAttachmentInput('');
    setLinkInput('');
    setTagInput('');
    onClose();
  };

  const watchedAttachments = watch('attachment_urls') || [];
  const watchedLinks = watch('external_links') || [];
  const watchedTags = watch('tags') || [];
  const watchedProgress = watch('progress');
  const courses = coursesData?.data || [];

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="xl" scrollBehavior="inside">
      <ModalOverlay />
      <ModalContent bg={bgColor} maxH="90vh">
        <form onSubmit={handleSubmit(onSubmit)}>
          <ModalHeader>
            {mode === 'edit' ? 'Edit Assignment' : 'Add New Assignment'}
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody p={4} overflowY="auto" maxH="60vh">
            <VStack spacing={6} align="stretch">
              {/* Basic Information */}
              <HStack spacing={4} w="full">
                <FormControl isInvalid={!!errors.title}>
                  <FormLabel>Title *</FormLabel>
                  <Input
                    {...register('title', {
                      required: 'Title is required',
                    })}
                    placeholder="Assignment title"
                  />
                  <FormErrorMessage>
                    {errors.title?.message}
                  </FormErrorMessage>
                </FormControl>

                <FormControl>
                  <FormLabel>Course</FormLabel>
                  <Select {...register('course_id')}>
                    <option value="">No Course</option>
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.course_code} - {course.course_name}
                      </option>
                    ))}
                  </Select>
                </FormControl>
              </HStack>

              <FormControl>
                <FormLabel>Description</FormLabel>
                <Textarea
                  {...register('description')}
                  placeholder="Assignment description..."
                  rows={3}
                />
              </FormControl>

              <HStack spacing={4} w="full">
                <FormControl isInvalid={!!errors.type}>
                  <FormLabel>Type *</FormLabel>
                  <Select
                    {...register('type', {
                      required: 'Type is required',
                    })}
                  >
                    <option value="homework">Homework</option>
                    <option value="project">Project</option>
                    <option value="exam">Exam</option>
                    <option value="quiz">Quiz</option>
                    <option value="paper">Paper</option>
                    <option value="presentation">Presentation</option>
                    <option value="lab">Lab</option>
                    <option value="other">Other</option>
                  </Select>
                  <FormErrorMessage>
                    {errors.type?.message}
                  </FormErrorMessage>
                </FormControl>

                <FormControl>
                  <FormLabel>Priority</FormLabel>
                  <Select {...register('priority')}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </Select>
                </FormControl>
              </HStack>

              {/* Dates */}
              <HStack spacing={4} w="full">
                <FormControl isInvalid={!!errors.due_date}>
                  <FormLabel>Due Date *</FormLabel>
                  <Input
                    type="datetime-local"
                    {...register('due_date', {
                      required: 'Due date is required',
                    })}
                  />
                  <FormErrorMessage>
                    {errors.due_date?.message}
                  </FormErrorMessage>
                </FormControl>

                <FormControl>
                  <FormLabel>Start Date</FormLabel>
                  <Input
                    type="datetime-local"
                    {...register('start_date')}
                  />
                </FormControl>
              </HStack>

              {/* Time and Points */}
              <HStack spacing={4} w="full">
                <FormControl>
                  <FormLabel>Estimated Hours</FormLabel>
                  <Controller
                    name="estimated_hours"
                    control={control}
                    render={({ field }) => (
                      <NumberInput
                        {...field}
                        min={0}
                        max={100}
                        onChange={(valueString) =>
                          field.onChange(parseInt(valueString) || 0)
                        }
                      >
                        <NumberInputField />
                        <NumberInputStepper>
                          <NumberIncrementStepper />
                          <NumberDecrementStepper />
                        </NumberInputStepper>
                      </NumberInput>
                    )}
                  />
                </FormControl>

                <FormControl>
                  <FormLabel>Max Points</FormLabel>
                  <Controller
                    name="max_points"
                    control={control}
                    render={({ field }) => (
                      <NumberInput
                        {...field}
                        min={0}
                        max={1000}
                        onChange={(valueString) =>
                          field.onChange(parseFloat(valueString) || 0)
                        }
                      >
                        <NumberInputField />
                        <NumberInputStepper>
                          <NumberIncrementStepper />
                          <NumberDecrementStepper />
                        </NumberInputStepper>
                      </NumberInput>
                    )}
                  />
                </FormControl>
              </HStack>

              {/* Status and Progress (for edit mode) */}
              {mode === 'edit' && (
                <>
                  <HStack spacing={4} w="full">
                    <FormControl>
                      <FormLabel>Status</FormLabel>
                      <Select {...register('status')}>
                        <option value="todo">To Do</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="submitted">Submitted</option>
                        <option value="graded">Graded</option>
                      </Select>
                    </FormControl>

                    <FormControl>
                      <FormLabel>Actual Hours</FormLabel>
                      <Controller
                        name="actual_hours"
                        control={control}
                        render={({ field }) => (
                          <NumberInput
                            {...field}
                            min={0}
                            max={100}
                            onChange={(valueString) =>
                              field.onChange(parseInt(valueString) || 0)
                            }
                          >
                            <NumberInputField />
                            <NumberInputStepper>
                              <NumberIncrementStepper />
                              <NumberDecrementStepper />
                            </NumberInputStepper>
                          </NumberInput>
                        )}
                      />
                    </FormControl>
                  </HStack>

                  <FormControl>
                    <FormLabel>Progress: {watchedProgress}%</FormLabel>
                    <Controller
                      name="progress"
                      control={control}
                      render={({ field }) => (
                        <Box>
                          <Slider
                            {...field}
                            min={0}
                            max={100}
                            step={5}
                            onChange={field.onChange}
                          >
                            <SliderTrack>
                              <SliderFilledTrack />
                            </SliderTrack>
                            <SliderThumb />
                          </Slider>
                          <Progress 
                            value={watchedProgress} 
                            colorScheme="blue" 
                            size="sm" 
                            mt={2} 
                          />
                        </Box>
                      )}
                    />
                  </FormControl>

                  <HStack spacing={4} w="full">
                    <FormControl>
                      <FormLabel>Earned Points</FormLabel>
                      <Controller
                        name="earned_points"
                        control={control}
                        render={({ field }) => (
                          <NumberInput
                            {...field}
                            min={0}
                            max={1000}
                            onChange={(valueString) =>
                              field.onChange(parseFloat(valueString) || 0)
                            }
                          >
                            <NumberInputField />
                            <NumberInputStepper>
                              <NumberIncrementStepper />
                              <NumberDecrementStepper />
                            </NumberInputStepper>
                          </NumberInput>
                        )}
                      />
                    </FormControl>

                    <FormControl>
                      <FormLabel>Grade</FormLabel>
                      <Input
                        {...register('grade')}
                        placeholder="A, B+, 95%, etc."
                      />
                    </FormControl>
                  </HStack>

                  <FormControl>
                    <FormLabel>Submission URL</FormLabel>
                    <Input
                      {...register('submission_url')}
                      placeholder="https://..."
                    />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Feedback</FormLabel>
                    <Textarea
                      {...register('feedback')}
                      placeholder="Instructor feedback..."
                      rows={3}
                    />
                  </FormControl>
                </>
              )}

              {/* Attachments */}
              <FormControl>
                <FormLabel>Attachments</FormLabel>
                <HStack>
                  <Input
                    placeholder="URL to attachment or file"
                    value={attachmentInput}
                    onChange={(e) => setAttachmentInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addAttachment();
                      }
                    }}
                  />
                  <Button onClick={addAttachment}>Add</Button>
                </HStack>
                {watchedAttachments.length > 0 && (
                  <Wrap mt={2}>
                    {watchedAttachments.map((url, index) => (
                      <WrapItem key={index}>
                        <Tag>
                          <TagLabel>{url}</TagLabel>
                          <TagCloseButton onClick={() => removeAttachment(index)} />
                        </Tag>
                      </WrapItem>
                    ))}
                  </Wrap>
                )}
              </FormControl>

              {/* External Links */}
              <FormControl>
                <FormLabel>External Links</FormLabel>
                <HStack>
                  <Input
                    placeholder="https://..."
                    value={linkInput}
                    onChange={(e) => setLinkInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addLink();
                      }
                    }}
                  />
                  <Button onClick={addLink}>Add</Button>
                </HStack>
                {watchedLinks.length > 0 && (
                  <Wrap mt={2}>
                    {watchedLinks.map((link, index) => (
                      <WrapItem key={index}>
                        <Tag>
                          <TagLabel>{link}</TagLabel>
                          <TagCloseButton onClick={() => removeLink(index)} />
                        </Tag>
                      </WrapItem>
                    ))}
                  </Wrap>
                )}
              </FormControl>

              {/* Tags */}
              <FormControl>
                <FormLabel>Tags</FormLabel>
                <HStack>
                  <Input
                    placeholder="Add tag..."
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                  />
                  <Button onClick={addTag}>Add</Button>
                </HStack>
                {watchedTags.length > 0 && (
                  <Wrap mt={2}>
                    {watchedTags.map((tag, index) => (
                      <WrapItem key={index}>
                        <Tag>
                          <TagLabel>{tag}</TagLabel>
                          <TagCloseButton onClick={() => removeTag(index)} />
                        </Tag>
                      </WrapItem>
                    ))}
                  </Wrap>
                )}
              </FormControl>

              {/* Notes */}
              <FormControl>
                <FormLabel>Notes</FormLabel>
                <Textarea
                  {...register('notes')}
                  placeholder="Additional notes..."
                  rows={3}
                />
              </FormControl>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={handleClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              colorScheme="brand"
              isLoading={isSubmitting}
              loadingText={mode === 'edit' ? 'Updating...' : 'Creating...'}
            >
              {mode === 'edit' ? 'Update Assignment' : 'Create Assignment'}
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
};

export default AssignmentForm;
