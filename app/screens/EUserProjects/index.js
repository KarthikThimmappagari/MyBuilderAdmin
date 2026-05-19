import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, ScrollView, TouchableOpacity, View, Image, Dimensions, Modal, Linking, Alert, Platform } from 'react-native';
import { BaseStyle, BaseColor, Images } from '@/config';
import {
  SafeAreaView,
  Text,
  TextInput,
  Icon,
  HeaderAnimated,
  Button,
  Header
} from '@/components';
import styles from './styles';
import { useTheme } from '@/config';
import Swiper from 'react-native-swiper';
import { Videos } from '../../config/videos';

const { width: screenWidth } = Dimensions.get('window');

const UserProjectDetails = ({ navigation, route }) => {
  const { project } = route.params || {};
  const { colors } = useTheme();
  const { t } = useTranslation();
  console.log("project", project);

  // Transform the API data to match our component structure
  const transformProjectData = (project) => {
    if (!project || !project[0]) return null;

    const projectItem = project[0];
    console.log("files_2d", project[0].files_2d);

    console.log("projectItem.files_2d", projectItem.files_2d);

    return {
      id: '#' + projectItem.ref_no,
      status: projectItem.status,
      location: 'Hyderabad',
      address: projectItem.project_address,
      plotArea: projectItem.plot_area,
      floors: projectItem.floors,
      package: projectItem.package,
      story: projectItem.how_it_started || `Construction project at ${projectItem.project_address}`,
      stages: projectItem.project_images?.map((stage, index) => ({
        id: stage.id,
        name: stage.title,
        status: stage.status,
        completed: stage.status === 'Completed',
        images: stage.file_url ? [{ uri: stage.file_url }] : [],
        description: stage.description,
        duration: stage.estimated_days ? `${stage.estimated_days} days` : 'Not specified',
        progress: stage.status === 'Completed' ? 100 : stage.status === 'In Progress' ? 50 : 0,
        startDate: stage.updated_at ? new Date(stage.updated_at).toLocaleDateString() : 'Not started',
        endDate: stage.estimated_days ? 'Calculated based on start' : 'Not specified',
        file_url: stage.file_url,
        file_type: stage.file_url?.split('.').pop()?.toLowerCase(),
        updated_at: stage.updated_at
      })) || [],
      structuralDrawings: projectItem.structural_drawings?.map(d => ({
        id: d.id,
        title: d.title || 'Structural Drawing',
        description: d.description,
        status: d.status,
        file_url: d.file_url,
        file_type: d.file_url?.split('.').pop()?.toLowerCase(),
        estimated_days: d.estimated_days,
        created_at: d.created_at,
        updated_at: d.updated_at,
        uploaded_by: d.uploaded_by,
      })) || [],

      files2D: projectItem.files_2d?.map(file => ({

        id: file.id,
        title: file.title || '2D Drawing',
        description: file.description,
        status: file.status,
        file_url: file.file_url,
        file_type: file.file_url?.split('.').pop()?.toLowerCase(),
        file_size: file.file_size,
        version: file.version,
        uploaded_by: file.uploaded_by,
        created_at: file.created_at,
        updated_at: file.updated_at,
      })) || [],
      files3D: projectItem.files_3d?.map(file => ({
        id: file.id,
        title: file.title || '3D Model',
        description: file.description,
        status: file.status,
        file_url: file.file_url,
        file_type: file.file_url?.split('.').pop()?.toLowerCase(),
        file_size: file.file_size,
        version: file.version,
        uploaded_by: file.uploaded_by,
        created_at: file.created_at,
        updated_at: file.updated_at,
      })) || [],
      otherFiles: projectItem.other_files?.map(file => ({
        id: file.id,
        title: file.title || 'Other Document',
        description: file.description,
        status: file.status,
        file_url: file.file_url,
        file_type: file.file_url?.split('.').pop()?.toLowerCase(),
        file_size: file.file_size,
        uploaded_by: file.uploaded_by,
        created_at: file.created_at,
        updated_at: file.updated_at,
      })) || [],

      progress: parseInt(projectItem.project_progress) || 0,
      startDate: projectItem.start_date ? new Date(projectItem.start_date).toLocaleDateString() : 'Not started',
      estimatedCompletion: projectItem.end_date ? new Date(projectItem.end_date).toLocaleDateString() : 'Not specified',
      created_at: projectItem.created_at,
      updated_at: projectItem.updated_at
    };
  };

  const projectData = transformProjectData(project);

  const [expandedSection, setExpandedSection] = useState('stages');
  const [selectedStage, setSelectedStage] = useState(null);
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const openImageGallery = (stage, imageIndex = 0) => {
    setSelectedStage(stage);
    setSelectedImageIndex(imageIndex);
    setImageModalVisible(true);
  };

  const openDrawingImage = (drawing) => {
    if (!drawing.file_url) return;

    setSelectedStage({
      name: drawing.title,
      images: [{ uri: drawing.file_url }],
      description: drawing.description,
      status: drawing.status,
    });
    setSelectedImageIndex(0);
    setImageModalVisible(true);
  };

  const closeImageGallery = () => {
    setImageModalVisible(false);
  };

  // const handleFileOpen = async (file) => {
  //   console.log("file_url", file);
  //   console.log("file", file.file_url);


  //   if (!file.file_url) {
  //     Alert.alert('Error', 'No file available');
  //     return;
  //   }

  //   try {
  //     const supported = await Linking.canOpenURL(file.file_url);
  //     console.log("supported", supported);

  //     if (supported) {
  //       await Linking.openURL(file.file_url);
  //     } else {
  //       Alert.alert('Error', 'Cannot open this file type');
  //     }
  //   } catch (error) {
  //     console.log('Error opening file:', error);
  //     Alert.alert('Error', 'Failed to open file');
  //   }
  // };
  const handleFileOpen = async (file) => {
    if (!file?.file_url) {
      Alert.alert('Error', 'No file available');
      return;
    }

    try {
      const url = encodeURI(file.file_url);

      if (Platform.OS === 'android') {
        // Android: open directly
        await Linking.openURL(url);
      } else {
        // iOS: optional safety check
        await Linking.openURL(url);
      }
    } catch (err) {
      console.log('File open error:', err);
      Alert.alert(
        'Unable to open file',
        'Please install a compatible app (PDF Viewer / Google Docs)'
      );
    }
  };

  const getStageStatusColor = (stage) => {
    switch (stage.status) {
      case 'Completed':
        return BaseColor.successGreen;
      case 'In Progress':
        return BaseColor.primaryOrange;
      case 'Pending':
        return BaseColor.warningYellow;
      case 'Not Started':
        return BaseColor.grayColor;
      default:
        return BaseColor.grayColor;
    }
  };

  const getStageStatusText = (stage) => {
    switch (stage.status) {
      case 'Completed':
        return 'Completed';
      case 'In Progress':
        return 'In Progress';
      case 'Pending':
        return 'Pending';
      case 'Not Started':
        return 'Not Started';
      default:
        return stage.status || 'Upcoming';
    }
  };

  const getStageIcon = (stage) => {
    switch (stage.status) {
      case 'completed':
        return 'check-circle';
      case 'ongoing':
        return 'sync-alt';
      case 'pending':
        return 'clock';
      case 'Not Started':
        return 'hourglass-start';
      default:
        return 'circle';
    }
  };

  const getFileTypeIcon = (fileType) => {
    if (fileType === 'pdf') return 'file-pdf';
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(fileType)) return 'file-image';
    if (['doc', 'docx'].includes(fileType)) return 'file-word';
    if (['xls', 'xlsx'].includes(fileType)) return 'file-excel';
    return 'file';
  };

  const isImageFile = (fileType) => {
    return ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(fileType);
  };

  const isDocumentFile = (fileType) => {
    return ['pdf', 'doc', 'docx', 'xls', 'xlsx'].includes(fileType);
  };

  const isPDFFile = (fileType) => {
    return fileType === 'pdf';
  };

  const renderProjectOverview = () => (
    <View style={[styles.overviewCard, { backgroundColor: colors.card }]}>
      <View style={styles.projectHeader}>
        <View>
          <Text title1 bold style={[styles.projectId, { color: colors.text }]}>
            {projectData.id}
          </Text>
          <View style={[
            styles.statusBadge,
            projectData.status === 'ongoing' ? styles.underConstruction : styles.completed
          ]}>
            <Text caption2 bold whiteColor>
              {projectData.status?.charAt(0).toUpperCase() + projectData.status?.slice(1)}
            </Text>
          </View>
        </View>
        <View style={styles.location}>
          <Icon name="map-marker-alt" size={16} color={colors.textSecondary} />
          <Text body2 style={[styles.locationText, { color: colors.textSecondary }]}>
            {projectData.location}
          </Text>
        </View>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text body1 bold style={{ color: colors.text }}>Overall Progress</Text>
          <Text body1 bold style={[styles.progressPercent, { color: colors.primary }]}>
            {projectData.progress}%
          </Text>
        </View>
        <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
          <View
            style={[styles.progressFill, { width: `${projectData.progress}%` }]}
          />
        </View>
        <View style={styles.progressDates}>
          <Text caption2 style={{ color: colors.textSecondary }}>
            Started: {projectData.startDate}
          </Text>
          <Text caption2 style={{ color: colors.textSecondary }}>
            Est. Completion: {projectData.estimatedCompletion}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderProjectDetails = () => (
    <View style={[styles.detailsCard, { backgroundColor: colors.card }]}>
      <Text title3 bold style={[styles.sectionTitle, { color: colors.text }]}>Project Details</Text>

      <View style={styles.detailItem}>
        <Icon name="home" size={16} color={colors.primary} />
        <Text body2 style={[styles.detailLabel, { color: colors.textSecondary }]}>Plot Area</Text>
        <Text bolder>:</Text>
        <Text body2 bold style={[styles.detailValue, { color: colors.text }]}> {projectData.plotArea}</Text>
      </View>

      <View style={styles.detailItem}>
        <Icon name="layer-group" size={16} color={colors.primary} />
        <Text body2 style={[styles.detailLabel, { color: colors.textSecondary }]}>Floors</Text>
        <Text bold>:</Text>
        <Text body2 bold style={[styles.detailValue, { color: colors.text }]}> {projectData.floors}</Text>
      </View>

      <View style={styles.detailItem}>
        <Icon name="star" size={16} color={colors.primary} />
        <Text body2 style={[styles.detailLabel, { color: colors.textSecondary }]}>Package</Text>
        <Text bold>:</Text>
        <Text body2 bold style={[styles.detailValue, { color: colors.text }]}> {projectData.package}</Text>
      </View>

      <View style={[styles.addressSection, { borderTopColor: colors.border }]}>
        <Icon name="map-pin" size={16} color={colors.primary} style={{ marginTop: 5 }} />
        <View style={styles.addressText}>
          <Text title3 bold style={[styles.detailLabel, { color: colors.text }]}>Address</Text>
          <Text body2 style={[styles.address, { color: colors.text }]}>{projectData.address}</Text>
        </View>
      </View>
    </View>
  );

  const renderProjectStory = () => (
    <View style={[styles.storyCard, { backgroundColor: colors.card }]}>
      <Text title3 bold style={[styles.sectionTitle, { color: colors.text }]}>Project Story</Text>
      <Text body2 style={[styles.storyText, { color: colors.text }]}>
        {projectData.story}
      </Text>
    </View>
  );

  const renderConstructionStages = () => (
    <View style={[styles.stagesCard, { backgroundColor: colors.card }]}>
      <TouchableOpacity
        style={styles.sectionHeader}
        onPress={() => toggleSection('stages')}
      >
        <Text title3 bold style={[styles.sectionTitle, { color: colors.text }]}>
          Construction Progress
          {/* ({projectData.stages.filter(stage => stage.status === 'Completed').length}/{projectData.stages.length}) */}
        </Text>
        <Icon
          name={expandedSection === 'stages' ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={colors.textSecondary}
        />
      </TouchableOpacity>

      {expandedSection === 'stages' && (
        <View style={styles.stagesList}>
          {projectData.stages.map((stage, index) => (
            <View key={stage.id} style={[styles.stageContainer, { borderBottomColor: colors.border }]}>
              <View style={styles.stageHeader}>
                <View style={styles.stageLeft}>
                  <View style={[
                    styles.stageIcon,
                    { backgroundColor: getStageStatusColor(stage) }
                  ]}>
                    <Icon
                      name="check-circle"
                      size={24}
                      color={stage.status == 'completed' ? BaseColor.successGreen : BaseColor.successGreen}
                      solid={stage.status === 'completed'}
                    />
                  </View>
                  <View style={styles.stageTitleContainer}>
                    <Text body1 bold style={[styles.stageName, { color: colors.text }]}>
                      {stage.name}
                    </Text>
                    {/* <Text caption2 style={{ color: colors.textSecondary, }}>
                      {getStageStatusText(stage)} • {stage.duration}
                    </Text> */}
                    {stage.updated_at && (
                      <Text caption2 style={{ color: colors.textSecondary, marginTop: 2 }}>
                        Updated: {new Date(stage.updated_at).toLocaleDateString()}
                      </Text>
                    )}
                  </View>
                </View>
              </View>

              <View style={styles.stageContent}>
                <Text body2 style={[styles.stageDescription, { color: colors.textSecondary }]}>
                  {stage.description}
                </Text>

                {stage.status === 'In Progress' && stage.progress > 0 && (
                  <View style={styles.stageProgressBar}>
                    <View style={[
                      styles.stageProgressFill,
                      {
                        width: `${stage.progress}%`,
                        backgroundColor: getStageStatusColor(stage)
                      }
                    ]} />
                  </View>
                )}

                {stage.file_url && isImageFile(stage.file_type) && (
                  <View style={styles.stageImagesContainer}>
                    <Swiper
                      style={styles.swiper}
                      showsButtons={false}
                      showsPagination={true}
                      dotStyle={styles.swiperDot}
                      activeDotStyle={styles.swiperActiveDot}
                      paginationStyle={styles.swiperPagination}
                      loop={false}
                      autoplay={false}
                    >
                      {stage.images.map((image, imageIndex) => (
                        <TouchableOpacity
                          key={imageIndex}
                          style={styles.stageImageContainer}
                          onPress={() => openImageGallery(stage, imageIndex)}
                          activeOpacity={0.9}
                        >
                          <Image
                            source={image}
                            style={styles.stageImage}
                            resizeMode="cover"
                            defaultSource={Images.placeholder}
                          />
                          <View style={styles.imageOverlay} />
                          <View style={styles.imageBadge}>
                            <Text caption2 bold whiteColor>
                              {imageIndex + 1}/{stage.images.length}
                            </Text>
                          </View>
                          {/* <View style={[
                            styles.imageStatusBadge,
                            { backgroundColor: getStageStatusColor(stage) }
                          ]}>
                            <Text caption2 bold whiteColor >
                              {getStageStatusText(stage)}
                            </Text>
                          </View> */}
                        </TouchableOpacity>
                      ))}
                    </Swiper>

                    <View style={styles.imageCounter}>
                      <Icon name="camera" size={14} color={colors.textSecondary} />
                      <Text caption2 style={{ color: colors.textSecondary, marginLeft: 4 }}>
                        {stage.images.length} {stage.images.length === 1 ? 'photo' : 'photos'}
                      </Text>
                    </View>
                  </View>
                )}
              </View>

              {index < projectData.stages.length - 1 && (
                <View style={[styles.timelineConnector, { backgroundColor: colors.border }]} />
              )}
            </View>
          ))}
        </View>
      )}
    </View>
  );

  // const renderStructuralDrawings = () => {
  //   // if (!projectData.structuralDrawings || projectData.structuralDrawings.length === 0) {
  //   //   return null;
  //   // }

  //   return (
  //     <View style={[styles.stagesCard, { backgroundColor: colors.card, marginTop: 16 }]}>
  //       <TouchableOpacity
  //         style={styles.sectionHeader}
  //         onPress={() => toggleSection('structural')}
  //       >
  //         <View style={styles.sectionTitleContainer}>
  //           {/* <Icon name="drafting-compass" size={20} color={colors.primary} style={{ marginRight: 8 }} /> */}
  //           <Text title3 bold style={[styles.sectionTitle, { color: colors.text }]}>
  //             Structural Drawings
  //           </Text>
  //         </View>
  //         <View style={styles.sectionHeaderRight}>
  //           <View style={[styles.drawingCountBadge, { backgroundColor: colors.primary + '20' }]}>
  //             <Text caption2 bold style={{ color: colors.primary }}>
  //               {projectData.structuralDrawings.length}
  //             </Text>
  //           </View>
  //           <Icon
  //             name={expandedSection === 'structural' ? 'chevron-up' : 'chevron-down'}
  //             size={20}
  //             color={colors.textSecondary}
  //           />
  //         </View>
  //       </TouchableOpacity>

  //       {expandedSection === 'structural' && (
  //         <View style={styles.drawingsList}>
  //           {projectData.structuralDrawings.map((drawing, index) => {
  //             const isImage = isImageFile(drawing.file_type);
  //             const isPDF = isPDFFile(drawing.file_type);
  //             const isDoc = isDocumentFile(drawing.file_type);

  //             return (
  //               <View
  //                 key={drawing.id || index}
  //                 style={[styles.drawingCard, {
  //                   backgroundColor: colors.background,
  //                   borderColor: colors.border
  //                 }]}
  //               >
  //                 {/* Drawing Header */}
  //                 {/* <View style={styles.drawingHeader}>
  //                   <View style={styles.drawingHeaderLeft}>
  //                     <View style={[
  //                       styles.drawingIconContainer,
  //                       {
  //                         backgroundColor: isImage
  //                           ? BaseColor.primaryBlue + '15'
  //                           : isPDF
  //                             ? BaseColor.dangerRed + '15'
  //                             : colors.primary + '15'
  //                       }
  //                     ]}>
  //                       <Icon
  //                         name={getFileTypeIcon(drawing.file_type)}
  //                         size={24}
  //                         color={isImage
  //                           ? BaseColor.primaryBlue
  //                           : isPDF
  //                             ? BaseColor.dangerRed
  //                             : colors.primary
  //                         }
  //                       />
  //                     </View>
  //                   </View>
  //                 </View> */}



  //                 {/* Drawing Preview Card */}
  //                 {drawing.file_url && (
  //                   <TouchableOpacity
  //                     style={[styles.drawingPreviewCard, {
  //                       backgroundColor: colors.card,
  //                       borderColor: colors.border
  //                     }]}
  //                     onPress={() =>
  //                       isImage
  //                         ? openDrawingImage(drawing)
  //                         : handleFileOpen(drawing)
  //                     }
  //                     activeOpacity={0.7}
  //                   >
  //                     {/* Preview Section */}
  //                     <View style={styles.previewSection}>
  //                       {isImage ? (
  //                         // Image Preview with overlay
  //                         <View style={styles.imagePreviewContainer}>
  //                           <Image
  //                             source={{ uri: drawing.file_url }}
  //                             style={styles.imagePreview}
  //                             resizeMode="cover"
  //                           />
  //                           <View style={styles.imagePreviewOverlay}>
  //                             <Icon name="expand-alt" size={20} color={BaseColor.whiteColor} />
  //                             <Text caption1 bold whiteColor style={{ marginTop: 4 }}>
  //                               Tap to View
  //                             </Text>
  //                           </View>
  //                         </View>
  //                       ) : isPDF ? (
  //                         // PDF Preview with icon
  //                         <View style={[styles.pdfPreviewContainer, {
  //                           backgroundColor: BaseColor.dangerRed + '10'
  //                         }]}>
  //                           <Icon
  //                             name="file-pdf"
  //                             size={40}
  //                             color={BaseColor.dangerRed}
  //                           />
  //                           <View style={styles.pdfIconBadge}>
  //                             <Icon name="external-link-alt" size={12} color={BaseColor.whiteColor} />
  //                           </View>
  //                         </View>
  //                       ) : (
  //                         // Other document preview
  //                         <View style={[styles.docPreviewContainer, {
  //                           backgroundColor: colors.primary + '10'
  //                         }]}>
  //                           <Icon
  //                             name={getFileTypeIcon(drawing.file_type)}
  //                             size={40}
  //                             color={colors.primary}
  //                           />
  //                         </View>
  //                       )}
  //                     </View>

  //                     {/* Action Section */}
  //                     <View style={styles.actionSection}>
  //                       <View style={styles.actionTextContainer}>
  //                         <Text body2 bold style={{ color: colors.text }}>
  //                           {isImage ? 'View Drawing' : 'Open Document'}
  //                         </Text>
  //                         <Text caption2 style={{ color: colors.textSecondary, marginTop: 2 }}>
  //                           {isImage
  //                             ? 'Preview & zoom in app'
  //                             : isPDF
  //                               ? 'Opens in PDF viewer for detailed review'
  //                               : 'Opens in external app'
  //                           }
  //                         </Text>
  //                       </View>
  //                       <View style={[styles.actionIconContainer, {
  //                         backgroundColor: isImage
  //                           ? BaseColor.primaryBlue + '15'
  //                           : colors.primary + '15'
  //                       }]}>
  //                         <Icon
  //                           name={isImage ? 'expand' : 'external-link-alt'}
  //                           size={16}
  //                           color={isImage ? BaseColor.primaryBlue : colors.primary}
  //                         />
  //                       </View>
  //                     </View>
  //                   </TouchableOpacity>
  //                 )}

  //                 {/* No File Available */}
  //                 {!drawing.file_url && (
  //                   <View style={styles.noFileContainer}>
  //                     <Icon name="file-slash" size={20} color={colors.textSecondary} />
  //                     <Text caption2 style={{ color: colors.textSecondary, marginTop: 4 }}>
  //                       No file attached
  //                     </Text>
  //                   </View>
  //                 )}
  //               </View>
  //             );
  //           })}
  //         </View>
  //       )}
  //     </View>
  //   );
  // };

  const renderImageModal = () => (
    <Modal
      visible={imageModalVisible}
      transparent={true}
      animationType="fade"
      onRequestClose={closeImageGallery}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={closeImageGallery} style={styles.closeButton}>
            <Icon name="times" size={24} color={BaseColor.whiteColor} />
          </TouchableOpacity>
          <View style={styles.modalTitleContainer}>
            <Text title3 bold whiteColor style={styles.modalTitle}>
              {selectedStage?.name}
            </Text>
            {/* {selectedStage?.status && (
              <Text caption2 whiteColor style={{ opacity: 0.8, marginTop: 4 }}>
                Status: {selectedStage.status}
              </Text>
            )} */}
          </View>
          <View style={styles.imageCounterModal}>
            <Text body2 whiteColor>
              {selectedImageIndex + 1}/{selectedStage?.images?.length}
            </Text>
          </View>
        </View>

        <Swiper
          style={styles.modalSwiper}
          index={selectedImageIndex}
          showsButtons={false}
          showsPagination={true}
          dotStyle={styles.modalDot}
          activeDotStyle={styles.modalActiveDot}
          loop={false}
        >
          {selectedStage?.images?.map((image, index) => (
            <View key={index} style={styles.modalImageContainer}>
              <Image
                source={image}
                style={styles.modalImage}
                resizeMode="contain"
              />
            </View>
          ))}
        </Swiper>

        {selectedStage?.description && (
          <View style={styles.modalFooter}>
            <Text body2 whiteColor style={{ opacity: 0.9 }}>
              {selectedStage.description}
            </Text>
          </View>
        )}
      </View>
    </Modal>
  );
  const is3DFile = (fileType) => {
    return ['skp', '3ds', 'fbx', 'obj', 'stl', 'dwg'].includes(fileType);
  };

  const is2DFile = (fileType) => {
    return ['dwg', 'dxf', 'ai', 'eps', 'svg'].includes(fileType);
  };

  const renderFilesSection = (title, files, sectionKey, iconName, iconColor) => {
    console.log("file_urls", files);

    // if (!files || files.length === 0) {
    //   return null;
    // }


    return (
      <View style={[styles.stagesCard, { backgroundColor: colors.card, marginTop: 16 }]}>
        <TouchableOpacity
          style={styles.sectionHeader}
          onPress={() => toggleSection(sectionKey)}
        >
          <View style={styles.sectionTitleContainer}>
            {/* <Icon name={iconName} size={20} color={iconColor} style={{ marginRight: 8 }} /> */}
            <Text title3 bold style={[styles.sectionTitle, { color: colors.text }]}>
              {title}
            </Text>
          </View>
          <View style={styles.sectionHeaderRight}>
            <View style={[styles.drawingCountBadge, { backgroundColor: iconColor + '20' }]}>
              <Text caption2 bold style={{ color: iconColor }}>
                {files.length}
              </Text>
            </View>
            <Icon
              name={expandedSection === sectionKey ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={colors.textSecondary}
            />
          </View>
        </TouchableOpacity>

        {expandedSection === sectionKey && (
          <View style={styles.drawingsList}>
            {files.map((file, index) => {
              const isImage = isImageFile(file.file_type);
              const isPDF = isPDFFile(file.file_type);
              const is3D = is3DFile(file.file_type);
              const is2D = is2DFile(file.file_type);

              return (
                <View
                  key={file.id || index}
                  style={[styles.drawingCard, {
                    backgroundColor: colors.background,
                    borderColor: colors.border
                  }]}
                >
                  {/* File Header with Info */}
                  {/* <View style={styles.fileHeader}>
                    <View style={styles.fileHeaderLeft}>
                      <View style={[
                        styles.fileIconContainer,
                        {
                          backgroundColor: iconColor + '15'
                        }
                      ]}>
                        <Icon
                          name={getFileTypeIcon(file.file_type)}
                          size={24}
                          color={iconColor}
                        />
                      </View>
                      <View style={styles.fileInfoContainer}>
                        <Text body1 bold style={{ color: colors.text }}>
                          {file.title}
                        </Text>
                        {file.description && (
                          <Text caption2 style={{ color: colors.textSecondary, marginTop: 2 }}>
                            {file.description}
                          </Text>
                        )}
                        <View style={styles.fileMetaContainer}>
                          {file.file_size && (
                            <Text caption2 style={{ color: colors.textSecondary }}>
                              {file.file_size} MB •
                            </Text>
                          )}
                          {file.version && (
                            <Text caption2 style={{ color: colors.textSecondary, marginLeft: 4 }}>
                              Version {file.version} •
                            </Text>
                          )}
                          <Text caption2 style={{ color: colors.textSecondary, marginLeft: 4 }}>
                            {file.updated_at ? new Date(file.updated_at).toLocaleDateString() : 'No date'}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View> */}

                  {/* File Preview Card */}
                  {file.file_url && (
                    <TouchableOpacity
                      style={[styles.drawingPreviewCard, {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                        marginTop: 8
                      }]}
                      onPress={() =>
                        isImage
                          ? openDrawingImage(file)
                          : handleFileOpen(file)
                      }
                      activeOpacity={0.7}
                    >
                      {/* Preview Section */}
                      <View style={styles.previewSection}>
                        {isImage ? (
                          // Image Preview
                          <View style={styles.imagePreviewContainer}>
                            <Image
                              source={{ uri: file.file_url }}
                              style={styles.imagePreview}
                              resizeMode="cover"
                            />
                            <View style={styles.imagePreviewOverlay}>
                              <Icon name="expand-alt" size={20} color={BaseColor.whiteColor} />
                              <Text caption1 bold whiteColor style={{ marginTop: 4 }}>
                                Tap to View
                              </Text>
                            </View>
                          </View>
                        ) : is3D ? (
                          // 3D File Preview
                          <View style={[styles.threeDPreviewContainer, {
                            backgroundColor: BaseColor.secondaryBlue + '10'
                          }]}>
                            <Icon
                              name="cube"
                              size={40}
                              color={BaseColor.secondaryBlue}
                            />
                            <View style={styles.threeDBadge}>
                              <Text caption2 bold style={{ color: BaseColor.secondaryBlue }}>
                                3D
                              </Text>
                            </View>
                          </View>
                        ) : is2D ? (
                          // 2D CAD File Preview
                          <View style={[styles.twoDPreviewContainer, {
                            backgroundColor: BaseColor.successGreen + '10'
                          }]}>
                            <Icon
                              name="drafting-compass"
                              size={40}
                              color={BaseColor.successGreen}
                            />
                            <View style={styles.twoDBadge}>
                              <Text caption2 bold style={{ color: BaseColor.successGreen }}>
                                2D
                              </Text>
                            </View>
                          </View>
                        ) : isPDF ? (
                          // PDF Preview
                          <View style={[styles.pdfPreviewContainer, {
                            backgroundColor: BaseColor.dangerRed + '10'
                          }]}>
                            <Icon
                              name="file-pdf"
                              size={40}
                              color={BaseColor.dangerRed}
                            />
                            <View style={styles.pdfIconBadge}>
                              <Icon name="external-link-alt" size={12} color={BaseColor.whiteColor} />
                            </View>
                          </View>
                        ) : (
                          // Other Document Preview
                          <View style={[styles.docPreviewContainer, {
                            backgroundColor: colors.primary + '10'
                          }]}>
                            <Icon
                              name={getFileTypeIcon(file.file_type)}
                              size={40}
                              color={colors.primary}
                            />
                          </View>
                        )}
                      </View>

                      {/* Action Section */}
                      <View style={styles.actionSection}>
                        <View style={styles.actionTextContainer}>
                          <Text body2 bold style={{ color: colors.text }}>
                            {isImage ? 'View Image' : 'Open File'}
                          </Text>
                          <Text caption2 style={{ color: colors.textSecondary, marginTop: 2 }}>
                            {isImage
                              ? 'Preview & zoom in app'
                              : is3D
                                ? 'Opens in 3D viewer app'
                                : is2D
                                  ? 'Opens in CAD viewer'
                                  : 'Opens in compatible app'
                            }
                          </Text>
                        </View>
                        <View style={[styles.actionIconContainer, {
                          backgroundColor: iconColor + '15'
                        }]}>
                          <Icon
                            name={isImage ? 'expand' : 'external-link-alt'}
                            size={16}
                            color={iconColor}
                          />
                        </View>
                      </View>
                    </TouchableOpacity>
                  )}

                  {/* No File Available */}
                  {!file.file_url && (
                    <View style={styles.noFileContainer}>
                      <Icon name="file-slash" size={20} color={colors.textSecondary} />
                      <Text caption2 style={{ color: colors.textSecondary, marginTop: 4 }}>
                        No file attached
                      </Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}
      </View>
    );
  };
  console.log("projectData.structuralDrawings", projectData);


  const renderStructuralDrawings = () => {
    return renderFilesSection(
      'Structural Drawings',
      projectData.structuralDrawings,
      'structural',
      'drafting-compass',
      BaseColor.primaryBlue
    );
  };
  const render2DFiles = () => {
    console.log("render2DFiles", projectData.files2D);

    return renderFilesSection(
      '2D Drawings & Plans',
      projectData.files2D,
      'files2d',
      'vector-square',
      BaseColor.primaryBlue
    );
  };


  const render3DFiles = () => {
    return renderFilesSection(
      '3D Models & Renderings',
      projectData.files3D,
      'files3d',
      'cube',
      BaseColor.primaryBlue
    );
  };
  const renderOtherFiles = () => {
    return renderFilesSection(
      'Other Documents',
      projectData.otherFiles,
      'otherFiles',
      'folder-open',
      BaseColor.primaryBlue
    );
  };


  if (!projectData) {
    return (
      <SafeAreaView
        style={[BaseStyle.safeAreaView, { backgroundColor: colors.background }]}
        edges={['right', 'top', 'left']}
      >
        <Header
          title="Project Details"
          renderLeft={() => {
            return <Icon name="angle-left" size={20} color={colors.text} enableRTL={true} />;
          }}
          onPressLeft={() => {
            navigation.goBack();
          }}
        />
        <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
          <Text body1 style={{ color: colors.text }}>No project data available</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[BaseStyle.safeAreaView, { backgroundColor: colors.background }]}
      edges={['right', 'top', 'left']}
    >
      <Header
        title="Project Details"
        renderLeft={() => {
          return <Icon name="angle-left" size={20} color={colors.text} enableRTL={true} />;
        }}
        onPressLeft={() => {
          navigation.goBack();
        }}
      />

      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {renderProjectOverview()}
        {renderProjectDetails()}
        {projectData.story && renderProjectStory()}
        {render2DFiles()}
        {render3DFiles()}
        {renderStructuralDrawings()}
        {renderOtherFiles()}

        {renderConstructionStages()}
        <View style={styles.bottomSpacer} />
      </ScrollView>

      {renderImageModal()}
    </SafeAreaView>
  );
};

export default UserProjectDetails;