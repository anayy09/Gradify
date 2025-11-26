import React from 'react';
import {
  Button,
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
  Flex,
  Spacer,
} from '@chakra-ui/react';
import { FiEdit, FiTrash2, FiMoreVertical, FiEye, FiPlus } from 'react-icons/fi';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { researchService } from '../../services/research';
import type { ResearchPaper } from '../../types';

interface ResearchPaperListProps {
  status?: string;
  onCreatePaper?: () => void;
  onEditPaper?: (paper: ResearchPaper) => void;
  onViewPaper?: (paper: ResearchPaper) => void;
}

const ResearchPaperList: React.FC<ResearchPaperListProps> = ({
  status,
  onCreatePaper,
  onEditPaper,
  onViewPaper,
}) => {
  const queryClient = useQueryClient();
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  const { data: papersData, isLoading, error } = useQuery({
    queryKey: ['research-papers', { status }],
    queryFn: () => researchService.getPapers({ 
      page: 1, 
      limit: 20,
      status: status 
    }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => researchService.deletePaper(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['research-papers'] });
      toast.success('Research paper deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to delete paper');
    },
  });

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this research paper?')) {
      deleteMutation.mutate(id);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'draft':
        return 'gray';
      case 'submitted':
        return 'blue';
      case 'under_review':
        return 'yellow';
      case 'accepted':
        return 'green';
      case 'published':
        return 'purple';
      case 'rejected':
        return 'red';
      default:
        return 'gray';
    }
  };

  if (isLoading) {
    return (
      <VStack spacing={4}>
        {[...Array(3)].map((_, i) => (
          <Card key={i} w="full">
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
      <Card>
        <CardBody>
          <Text color="red.500" textAlign="center">
            Failed to load research papers. Please try again.
          </Text>
        </CardBody>
      </Card>
    );
  }

  if (!papersData?.data.length) {
    return (
      <Card>
        <CardBody>
          <VStack spacing={4} py={8}>
            <Text color="gray.500" fontSize="lg">
              No research papers found
            </Text>
            <Text color="gray.400" textAlign="center">
              Start building your research portfolio by adding your first paper
            </Text>
            <Button leftIcon={<FiPlus />} colorScheme="brand" onClick={onCreatePaper}>
              Add Research Paper
            </Button>
          </VStack>
        </CardBody>
      </Card>
    );
  }

  return (
    <VStack spacing={4} align="stretch">
      <Flex>
        <Heading size="lg">Research Papers</Heading>
        <Spacer />
        <Button leftIcon={<FiPlus />} colorScheme="brand" onClick={onCreatePaper}>
          Add Paper
        </Button>
      </Flex>

      {papersData.data.map((paper) => (
        <Card
          key={paper.id}
          bg={cardBg}
          borderColor={borderColor}
          borderWidth="1px"
          _hover={{ borderColor: 'brand.300', shadow: 'md' }}
          transition="all 0.2s"
        >
          <CardBody>
            <VStack spacing={3} align="stretch">
              <Flex>
                <VStack spacing={1} align="start" flex={1}>
                  <Heading size="md" noOfLines={2}>
                    {paper.title}
                  </Heading>
                  <HStack spacing={2}>
                    <Badge colorScheme={getStatusColor(paper.status)}>
                      {paper.status}
                    </Badge>
                    {paper.venue_type && (
                      <Badge variant="outline">
                        {paper.venue_type}
                      </Badge>
                    )}
                    {paper.research_area && (
                      <Badge variant="subtle" colorScheme="blue">
                        {paper.research_area}
                      </Badge>
                    )}
                  </HStack>
                </VStack>
                <Menu>
                  <MenuButton
                    as={IconButton}
                    icon={<FiMoreVertical />}
                    variant="ghost"
                    size="sm"
                  />
                  <MenuList>
                    <MenuItem icon={<FiEye />} onClick={() => onViewPaper?.(paper)}>
                      View Details
                    </MenuItem>
                    <MenuItem icon={<FiEdit />} onClick={() => onEditPaper?.(paper)}>
                      Edit
                    </MenuItem>
                    <MenuItem
                      icon={<FiTrash2 />}
                      color="red.500"
                      onClick={() => handleDelete(paper.id)}
                    >
                      Delete
                    </MenuItem>
                  </MenuList>
                </Menu>
              </Flex>

              {paper.abstract && (
                <Text color="gray.600" noOfLines={2} fontSize="sm">
                  {paper.abstract}
                </Text>
              )}

              <HStack spacing={4} fontSize="sm" color="gray.500">
                {paper.authors.length > 0 && (
                  <Text>
                    <Text as="span" fontWeight="medium">Authors:</Text>{' '}
                    {paper.authors.slice(0, 3).join(', ')}
                    {paper.authors.length > 3 && ` +${paper.authors.length - 3} more`}
                  </Text>
                )}
                {paper.venue_name && (
                  <Text>
                    <Text as="span" fontWeight="medium">Venue:</Text>{' '}
                    {paper.venue_name}
                  </Text>
                )}
              </HStack>

              {paper.keywords && paper.keywords.length > 0 && (
                <HStack spacing={1} flexWrap="wrap">
                  {paper.keywords.slice(0, 5).map((keyword, index) => (
                    <Badge key={index} size="sm" variant="subtle">
                      {keyword}
                    </Badge>
                  ))}
                  {paper.keywords.length > 5 && (
                    <Badge size="sm" variant="subtle">
                      +{paper.keywords.length - 5} more
                    </Badge>
                  )}
                </HStack>
              )}

              <HStack spacing={6} fontSize="sm" color="gray.500">
                {paper.citations > 0 && (
                  <Text>
                    <Text as="span" fontWeight="medium">{paper.citations}</Text> citations
                  </Text>
                )}
                {paper.views > 0 && (
                  <Text>
                    <Text as="span" fontWeight="medium">{paper.views}</Text> views
                  </Text>
                )}
                <Text>
                  Created {new Date(paper.created_at).toLocaleDateString()}
                </Text>
              </HStack>
            </VStack>
          </CardBody>
        </Card>
      ))}
    </VStack>
  );
};

export default ResearchPaperList;
