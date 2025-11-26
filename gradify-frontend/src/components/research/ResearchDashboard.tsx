import React from 'react';
import {
  Box,
  Container,
  Heading,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Button,
  HStack,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  useToast,
  VStack,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Card,
  CardBody,
  Text,
  Icon,
  useColorModeValue,
} from '@chakra-ui/react';
import { FiPlus, FiBookOpen, FiFileText, FiTrendingUp, FiClock } from 'react-icons/fi';
import { useQuery } from '@tanstack/react-query';

import ResearchPaperList from './ResearchPaperList';
import ResearchPaperForm from './ResearchPaperForm';
import { researchService } from '../../services/research';

const ResearchDashboard: React.FC = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  const cardBg = useColorModeValue('white', 'gray.800');
  const statIconColor = useColorModeValue('brand.500', 'brand.300');

  // Fetch research statistics
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['research-stats'],
    queryFn: () => researchService.getStats(),
  });

  const handleFormSuccess = () => {
    onClose();
    toast({
      title: 'Success',
      description: 'Research paper added successfully',
      status: 'success',
      duration: 3000,
    });
  };

  const statsData = [
    {
      label: 'Total Papers',
      value: stats?.total_papers || 0,
      icon: FiFileText,
      helpText: 'All research papers',
    },
    {
      label: 'Published',
      value: stats?.published_papers || 0,
      icon: FiBookOpen,
      helpText: 'Published papers',
    },
    {
      label: 'In Progress',
      value: stats?.in_progress_papers || 0,
      icon: FiClock,
      helpText: 'Draft & under review',
    },
    {
      label: 'This Month',
      value: stats?.papers_this_month || 0,
      icon: FiTrendingUp,
      helpText: 'Papers created this month',
    },
  ];

  return (
    <Container maxW="7xl" py={8}>
      <VStack spacing={8} align="stretch">
        {/* Header */}
        <HStack justify="space-between" align="center">
          <VStack align="start" spacing={1}>
            <Heading size="xl" color="brand.600">
              Research Management
            </Heading>
            <Text color="gray.600">
              Manage your research papers, publications, and academic work
            </Text>
          </VStack>
          <Button
            leftIcon={<Icon as={FiPlus} />}
            colorScheme="brand"
            onClick={onOpen}
          >
            Add Paper
          </Button>
        </HStack>

        {/* Statistics Cards */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
          {statsData.map((stat, index) => (
            <Card key={index} bg={cardBg} shadow="sm" borderWidth={1}>
              <CardBody>
                <Stat>
                  <HStack spacing={3}>
                    <Box
                      p={3}
                      bg={useColorModeValue('brand.50', 'brand.900')}
                      borderRadius="lg"
                    >
                      <Icon as={stat.icon} size="20px" color={statIconColor} />
                    </Box>
                    <Box>
                      <StatLabel fontSize="sm" color="gray.600">
                        {stat.label}
                      </StatLabel>
                      <StatNumber fontSize="2xl" color="gray.800">
                        {statsLoading ? '-' : stat.value}
                      </StatNumber>
                      <StatHelpText fontSize="xs" color="gray.500">
                        {stat.helpText}
                      </StatHelpText>
                    </Box>
                  </HStack>
                </Stat>
              </CardBody>
            </Card>
          ))}
        </SimpleGrid>

        {/* Research Content Tabs */}
        <Card bg={cardBg} shadow="sm" borderWidth={1}>
          <CardBody p={0}>
            <Tabs colorScheme="brand" variant="line">
              <TabList px={6} pt={4}>
                <Tab>All Papers</Tab>
                <Tab>Drafts</Tab>
                <Tab>Under Review</Tab>
                <Tab>Published</Tab>
              </TabList>
              <TabPanels>
                <TabPanel>
                  <ResearchPaperList />
                </TabPanel>
                <TabPanel>
                  <ResearchPaperList status="draft" />
                </TabPanel>
                <TabPanel>
                  <ResearchPaperList status="under_review,submitted" />
                </TabPanel>
                <TabPanel>
                  <ResearchPaperList status="published" />
                </TabPanel>
              </TabPanels>
            </Tabs>
          </CardBody>
        </Card>
      </VStack>

      {/* Add Paper Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="4xl" scrollBehavior="inside">
        <ModalOverlay />
        <ModalContent maxH="90vh">
          <ModalHeader>Add Research Paper</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <ResearchPaperForm
              onSubmit={handleFormSuccess}
              onCancel={onClose}
            />
          </ModalBody>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default ResearchDashboard;
