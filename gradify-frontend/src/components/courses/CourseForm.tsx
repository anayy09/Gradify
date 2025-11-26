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
  Text,
  useColorModeValue,
} from '@chakra-ui/react';
import { useForm, Controller } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { courseService } from '../../services/course';
import type { Course, CreateCourseRequest } from '../../types';

interface CourseFormProps {
  isOpen: boolean;
  onClose: () => void;
  course?: Course | null;
  mode?: 'create' | 'edit';
}

interface FormData {
  course_code: string;
  course_name: string;
  credits: number;
  semester: string;
  year: number;
  instructor: string;
  location: string;
  description: string;
  status: string;
  grade: string;
  gpa_points: number;
  meeting_times: string[];
  prerequisites: string[];
}

const CourseForm: React.FC<CourseFormProps> = ({
  isOpen,
  onClose,
  course,
  mode = 'create',
}) => {
  const queryClient = useQueryClient();
  const bgColor = useColorModeValue('white', 'gray.800');
  const [meetingTimeInput, setMeetingTimeInput] = React.useState('');
  const [prerequisiteInput, setPrerequisiteInput] = React.useState('');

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
      course_code: '',
      course_name: '',
      credits: 3,
      semester: 'Fall',
      year: new Date().getFullYear(),
      instructor: '',
      location: '',
      description: '',
      status: 'enrolled',
      grade: '',
      gpa_points: 0,
      meeting_times: [],
      prerequisites: [],
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateCourseRequest) => courseService.createCourse(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      toast.success('Course created successfully');
      onClose();
      reset();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to create course');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateCourseRequest }) =>
      courseService.updateCourse(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      toast.success('Course updated successfully');
      onClose();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to update course');
    },
  });

  React.useEffect(() => {
    if (course && mode === 'edit') {
      reset({
        course_code: course.course_code,
        course_name: course.course_name,
        credits: course.credits,
        semester: course.semester,
        year: course.year,
        instructor: course.instructor || '',
        location: course.location || '',
        description: course.description || '',
        status: course.status || 'enrolled',
        grade: course.grade || '',
        gpa_points: course.gpa_points || 0,
        meeting_times: course.meeting_times || [],
        prerequisites: course.prerequisites || [],
      });
    }
  }, [course, mode, reset]);

  const onSubmit = async (data: FormData) => {
    const courseData: CreateCourseRequest = {
      course_code: data.course_code,
      course_name: data.course_name,
      credits: data.credits,
      semester: data.semester,
      year: data.year,
      instructor: data.instructor || undefined,
      location: data.location || undefined,
      description: data.description || undefined,
      status: data.status,
      grade: data.grade || undefined,
      gpa_points: data.gpa_points || undefined,
      meeting_times: data.meeting_times.length > 0 ? data.meeting_times : undefined,
      prerequisites: data.prerequisites.length > 0 ? data.prerequisites : undefined,
    };

    if (mode === 'edit' && course) {
      updateMutation.mutate({ id: course.id, data: courseData });
    } else {
      createMutation.mutate(courseData);
    }
  };

  const addMeetingTime = () => {
    if (meetingTimeInput.trim()) {
      const currentTimes = getValues('meeting_times');
      setValue('meeting_times', [...currentTimes, meetingTimeInput.trim()]);
      setMeetingTimeInput('');
    }
  };

  const removeMeetingTime = (index: number) => {
    const currentTimes = getValues('meeting_times');
    setValue('meeting_times', currentTimes.filter((_, i) => i !== index));
  };

  const addPrerequisite = () => {
    if (prerequisiteInput.trim()) {
      const currentPrereqs = getValues('prerequisites');
      setValue('prerequisites', [...currentPrereqs, prerequisiteInput.trim()]);
      setPrerequisiteInput('');
    }
  };

  const removePrerequisite = (index: number) => {
    const currentPrereqs = getValues('prerequisites');
    setValue('prerequisites', currentPrereqs.filter((_, i) => i !== index));
  };

  const handleClose = () => {
    reset();
    setMeetingTimeInput('');
    setPrerequisiteInput('');
    onClose();
  };

  const watchedMeetingTimes = watch('meeting_times') || [];
  const watchedPrerequisites = watch('prerequisites') || [];
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear - 5 + i);

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="xl">
      <ModalOverlay />
      <ModalContent bg={bgColor}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <ModalHeader>
            {mode === 'edit' ? 'Edit Course' : 'Add New Course'}
          </ModalHeader>
          <ModalCloseButton />
          
          <ModalBody>
            <VStack spacing={6}>
              {/* Basic Information */}
              <HStack spacing={4} w="full">
                <FormControl isInvalid={!!errors.course_code}>
                  <FormLabel>Course Code *</FormLabel>
                  <Input
                    {...register('course_code', {
                      required: 'Course code is required',
                    })}
                    placeholder="e.g., CS 101"
                  />
                  <FormErrorMessage>
                    {errors.course_code?.message}
                  </FormErrorMessage>
                </FormControl>

                <FormControl isInvalid={!!errors.credits}>
                  <FormLabel>Credits *</FormLabel>
                  <Controller
                    name="credits"
                    control={control}
                    rules={{ required: 'Credits is required', min: 1, max: 10 }}
                    render={({ field }) => (
                      <NumberInput
                        {...field}
                        min={1}
                        max={10}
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
                  <FormErrorMessage>
                    {errors.credits?.message}
                  </FormErrorMessage>
                </FormControl>
              </HStack>

              <FormControl isInvalid={!!errors.course_name}>
                <FormLabel>Course Name *</FormLabel>
                <Input
                  {...register('course_name', {
                    required: 'Course name is required',
                  })}
                  placeholder="e.g., Introduction to Computer Science"
                />
                <FormErrorMessage>
                  {errors.course_name?.message}
                </FormErrorMessage>
              </FormControl>

              <HStack spacing={4} w="full">
                <FormControl isInvalid={!!errors.semester}>
                  <FormLabel>Semester *</FormLabel>
                  <Select
                    {...register('semester', {
                      required: 'Semester is required',
                    })}
                  >
                    <option value="Fall">Fall</option>
                    <option value="Spring">Spring</option>
                    <option value="Summer">Summer</option>
                  </Select>
                  <FormErrorMessage>
                    {errors.semester?.message}
                  </FormErrorMessage>
                </FormControl>

                <FormControl isInvalid={!!errors.year}>
                  <FormLabel>Year *</FormLabel>
                  <Select
                    {...register('year', {
                      required: 'Year is required',
                      valueAsNumber: true,
                    })}
                  >
                    {years.map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </Select>
                  <FormErrorMessage>
                    {errors.year?.message}
                  </FormErrorMessage>
                </FormControl>
              </HStack>

              <HStack spacing={4} w="full">
                <FormControl>
                  <FormLabel>Instructor</FormLabel>
                  <Input
                    {...register('instructor')}
                    placeholder="e.g., Dr. Smith"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel>Location</FormLabel>
                  <Input
                    {...register('location')}
                    placeholder="e.g., Room 101, Science Building"
                  />
                </FormControl>
              </HStack>

              <FormControl>
                <FormLabel>Description</FormLabel>
                <Textarea
                  {...register('description')}
                  placeholder="Course description..."
                  rows={3}
                />
              </FormControl>

              {/* Meeting Times */}
              <FormControl>
                <FormLabel>Meeting Times</FormLabel>
                <HStack>
                  <Input
                    placeholder="e.g., Mon/Wed/Fri 10:00-11:00 AM"
                    value={meetingTimeInput}
                    onChange={(e) => setMeetingTimeInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addMeetingTime();
                      }
                    }}
                  />
                  <Button onClick={addMeetingTime}>Add</Button>
                </HStack>
                {watchedMeetingTimes.length > 0 && (
                  <Wrap mt={2}>
                    {watchedMeetingTimes.map((time, index) => (
                      <WrapItem key={index}>
                        <Tag>
                          <TagLabel>{time}</TagLabel>
                          <TagCloseButton onClick={() => removeMeetingTime(index)} />
                        </Tag>
                      </WrapItem>
                    ))}
                  </Wrap>
                )}
              </FormControl>

              {/* Prerequisites */}
              <FormControl>
                <FormLabel>Prerequisites</FormLabel>
                <HStack>
                  <Input
                    placeholder="e.g., CS 100, MATH 101"
                    value={prerequisiteInput}
                    onChange={(e) => setPrerequisiteInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addPrerequisite();
                      }
                    }}
                  />
                  <Button onClick={addPrerequisite}>Add</Button>
                </HStack>
                {watchedPrerequisites.length > 0 && (
                  <Wrap mt={2}>
                    {watchedPrerequisites.map((prereq, index) => (
                      <WrapItem key={index}>
                        <Tag>
                          <TagLabel>{prereq}</TagLabel>
                          <TagCloseButton onClick={() => removePrerequisite(index)} />
                        </Tag>
                      </WrapItem>
                    ))}
                  </Wrap>
                )}
              </FormControl>

              {/* Status and Grade */}
              <HStack spacing={4} w="full">
                <FormControl>
                  <FormLabel>Status</FormLabel>
                  <Select {...register('status')}>
                    <option value="enrolled">Enrolled</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="dropped">Dropped</option>
                    <option value="withdrawn">Withdrawn</option>
                  </Select>
                </FormControl>

                <FormControl>
                  <FormLabel>Grade</FormLabel>
                  <Input
                    {...register('grade')}
                    placeholder="e.g., A, B+, C-"
                  />
                </FormControl>
              </HStack>

              <FormControl>
                <FormLabel>GPA Points</FormLabel>
                <Controller
                  name="gpa_points"
                  control={control}
                  render={({ field }) => (
                    <NumberInput
                      {...field}
                      min={0}
                      max={4}
                      step={0.1}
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
                <Text fontSize="sm" color="gray.500" mt={1}>
                  Typically: A=4.0, B=3.0, C=2.0, D=1.0, F=0.0
                </Text>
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
              {mode === 'edit' ? 'Update Course' : 'Create Course'}
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
};

export default CourseForm;
