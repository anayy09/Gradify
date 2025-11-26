import React, { useState } from 'react';
import {
  Box,
  Container,
  Heading,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Button,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  IconButton,
  HStack,
  VStack,
  useColorModeValue,
} from '@chakra-ui/react';
import { FiPlus, FiBarChart, FiCalendar, FiUsers } from 'react-icons/fi';
import { ResearchDashboard, ResearchPaperList, ResearchPaperForm } from '../components/research';
import type { ResearchPaper } from '../types';

const ResearchPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [selectedPaper, setSelectedPaper] = useState<ResearchPaper | null>(null);
  const { isOpen: isFormOpen, onOpen: onFormOpen, onClose: onFormClose } = useDisclosure();
  
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const cardBg = useColorModeValue('white', 'gray.800');

  const handleCreatePaper = () => {
    setSelectedPaper(null);
    onFormOpen();
  };

  const handleEditPaper = (paper: ResearchPaper) => {
    setSelectedPaper(paper);
    onFormOpen();
  };

  const handleFormSuccess = () => {
    onFormClose();
    setSelectedPaper(null);
  };

  const tabs = [
    { label: 'Dashboard', icon: FiBarChart, component: ResearchDashboard },
    { label: 'Papers', icon: FiBarChart, component: ResearchPaperList },
    { label: 'Conferences', icon: FiCalendar, component: () => <Box>Conferences Coming Soon</Box> },
    { label: 'Collaborations', icon: FiUsers, component: () => <Box>Collaborations Coming Soon</Box> },
  ];

  return (
    <Box minH="100vh" bg={bgColor}>
      <Container maxW="container.xl" py={8}>
        <VStack spacing={6} align="stretch">
          {/* Header */}
          <HStack justify="space-between" align="center">
            <Heading size="lg" color="brand.700">
              Research Management
            </Heading>
            <Button
              leftIcon={<FiPlus />}
              colorScheme="brand"
              onClick={handleCreatePaper}
              size="md"
            >
              New Research Paper
            </Button>
          </HStack>

          {/* Navigation Tabs */}
          <Box bg={cardBg} borderRadius="lg" shadow="sm" overflow="hidden">
            <Tabs
              index={activeTab}
              onChange={setActiveTab}
              variant="enclosed"
              colorScheme="brand"
            >
              <TabList borderBottom="1px" borderColor="gray.200">
                {tabs.map((tab, index) => (
                  <Tab key={index}>
                    <HStack>
                      <IconButton
                        as="span"
                        aria-label={tab.label}
                        icon={<tab.icon />}
                        size="sm"
                        variant="ghost"
                        colorScheme="brand"
                      />
                      <span>{tab.label}</span>
                    </HStack>
                  </Tab>
                ))}
              </TabList>

              <TabPanels>
                {tabs.map((tab, index) => (
                  <TabPanel key={index} p={6}>
                    {index === 0 && <ResearchDashboard />}
                    {index === 1 && <ResearchPaperList onEditPaper={handleEditPaper} onCreatePaper={handleCreatePaper} />}
                    {index > 1 && <tab.component />}
                  </TabPanel>
                ))}
              </TabPanels>
            </Tabs>
          </Box>
        </VStack>
      </Container>

      {/* Research Paper Form Modal */}
      <Modal isOpen={isFormOpen} onClose={onFormClose} size="xl">
        <ModalOverlay />
        <ModalContent maxW="800px">
          <ModalHeader>
            {selectedPaper ? 'Edit Research Paper' : 'Create New Research Paper'}
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <ResearchPaperForm
              paper={selectedPaper || undefined}
              onSubmit={handleFormSuccess}
              onCancel={onFormClose}
            />
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default ResearchPage;
