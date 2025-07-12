import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput,
  Alert,
  ListRenderItem,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";

type Address = {
  id: string;
  title: string;
  location: string;
  phone: string;
  details: string;
};

// Separate AddressItem component wrapped with React.memo for better performance
const AddressItem = React.memo(({ 
  item, 
  selectedAddress, 
  onSelect, 
  onEdit, 
  onDelete, 
  canDelete 
}: {
  item: Address;
  selectedAddress: string;
  onSelect: (id: string) => void;
  onEdit: (address: Address) => void;
  onDelete: (id: string) => void;
  canDelete: boolean;
}) => {
  const isSelected = selectedAddress === item.id;
  
  return (
    <TouchableOpacity
      className={`p-4 border rounded-lg mb-4 ${
        isSelected ? "border-blue-500" : "border-gray-300"
      }`}
      onPress={() => onSelect(item.id)}
    >
      <View className="flex-row justify-between items-center mb-2">
        <Text className="font-semibold text-lg">{item.title}</Text>
        <View className="flex-row items-center space-x-3">
          <TouchableOpacity onPress={() => onEdit(item)}>
            <Ionicons
              name="pencil"
              size={18}
              color={isSelected ? "blue" : "gray"}
            />
          </TouchableOpacity>
          {canDelete && (
            <TouchableOpacity onPress={() => onDelete(item.id)}>
              <Ionicons
                name="trash-outline"
                size={18}
                color="red"
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
      <Text className="text-gray-600 font-medium">{item.location}</Text>
      <Text className="text-gray-600">{item.phone}</Text>
      <Text className="text-gray-600 mt-2">{item.details}</Text>
    </TouchableOpacity>
  );
});

const ShippingBillingScreen = () => {
  const [selectedAddress, setSelectedAddress] = useState("home");
  const navigation = useNavigation();
  const [isModalVisible, setModalVisible] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  
  // Form state for modal
  const [formData, setFormData] = useState({
    title: "",
    location: "",
    phone: "",
    details: "",
  });

  // Dynamic address list
  const [addressList, setAddressList] = useState<Address[]>([
    {
      id: "home",
      title: "🏠 Home",
      location: "Harrakh",
      phone: "7903409600",
      details: "ground floor,harrakh,begusarai,bihar",
    },
    {
      id: "office",
      title: "🏢 Office",
      location: "Bihar",
      phone: "7903409600",
      details: "near desh ratan school,harrakh,begusarai.bihar",
    },
  ]);

  // Memoized values to prevent unnecessary re-calculations
  const canDeleteAddresses = useMemo(() => addressList.length > 1, [addressList.length]);
  
  const selectedAddressDetails = useMemo(() => {
    return addressList.find(addr => addr.id === selectedAddress);
  }, [addressList, selectedAddress]);

  // Generate unique ID for new addresses
  const generateId = useCallback(() => {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }, []);

  // Reset form data
  const resetForm = useCallback(() => {
    setFormData({
      title: "",
      location: "",
      phone: "",
      details: "",
    });
    setEditingAddress(null);
  }, []);

  // Open modal for adding new address
  const openAddModal = useCallback(() => {
    resetForm();
    setModalVisible(true);
  }, [resetForm]);

  // Open modal for editing existing address
  const openEditModal = useCallback((address: Address) => {
    setEditingAddress(address);
    setFormData({
      title: address.title,
      location: address.location,
      phone: address.phone,
      details: address.details,
    });
    setModalVisible(true);
  }, []);

  // Validate form data
  const validateForm = useCallback(() => {
    if (!formData.title.trim()) {
      Alert.alert("Error", "Please enter a title for the address");
      return false;
    }
    if (!formData.location.trim()) {
      Alert.alert("Error", "Please enter the city/location");
      return false;
    }
    if (!formData.phone.trim()) {
      Alert.alert("Error", "Please enter a phone number");
      return false;
    }
    if (!formData.details.trim()) {
      Alert.alert("Error", "Please enter address details");
      return false;
    }
    return true;
  }, [formData]);

  // Handle add/edit address submission
  const handleSubmitAddress = useCallback(() => {
    if (!validateForm()) return;

    if (editingAddress) {
      // Update existing address
      setAddressList(prevList =>
        prevList.map(addr =>
          addr.id === editingAddress.id
            ? { ...addr, ...formData }
            : addr
        )
      );
      Alert.alert("Success", "Address updated successfully!");
    } else {
      // Add new address
      const newAddress: Address = {
        id: generateId(),
        ...formData,
      };
      setAddressList(prevList => [...prevList, newAddress]);
      
      // Auto-select the newly added address
      setSelectedAddress(newAddress.id);
      Alert.alert("Success", "New address added successfully!");
    }

    setModalVisible(false);
    resetForm();
  }, [validateForm, editingAddress, formData, generateId, resetForm]);

  // Handle delete address
  const handleDeleteAddress = useCallback((addressId: string) => {
    if (!canDeleteAddresses) {
      Alert.alert("Error", "You must have at least one address");
      return;
    }

    Alert.alert(
      "Delete Address",
      "Are you sure you want to delete this address?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            setAddressList(prevList => prevList.filter(addr => addr.id !== addressId));
            
            // If the deleted address was selected, select the first remaining address
            if (selectedAddress === addressId) {
              const remainingAddresses = addressList.filter(addr => addr.id !== addressId);
              if (remainingAddresses.length > 0) {
                setSelectedAddress(remainingAddresses[0].id);
              }
            }
          },
        },
      ]
    );
  }, [canDeleteAddresses, selectedAddress, addressList]);

  // Close modal
  const closeModal = useCallback(() => {
    setModalVisible(false);
    resetForm();
  }, [resetForm]);

  // Handle address selection
  const handleAddressSelect = useCallback((addressId: string) => {
    setSelectedAddress(addressId);
  }, []);

  // Handle navigation to payment
  const handleGoToPayment = useCallback(() => {
    if (!selectedAddress) {
      Alert.alert("Error", "Please select a shipping address");
      return;
    }
    router.push("/payment");
  }, [selectedAddress]);

  // Handle form input changes
  const handleFormChange = useCallback((field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  // Optimized render function for FlatList
  const renderAddressItem: ListRenderItem<Address> = useCallback(({ item }) => (
    <AddressItem
      item={item}
      selectedAddress={selectedAddress}
      onSelect={handleAddressSelect}
      onEdit={openEditModal}
      onDelete={handleDeleteAddress}
      canDelete={canDeleteAddresses}
    />
  ), [selectedAddress, handleAddressSelect, openEditModal, handleDeleteAddress, canDeleteAddresses]);

  // Header component
  const renderHeader = useCallback(() => (
    <View className="flex flex-row items-center mb-4">
      <TouchableOpacity
        className="bg-gray-200 p-2 rounded-full shadow mr-5"
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="arrow-back-outline" size={20} color="black" />
      </TouchableOpacity>
      <Text className="text-lg font-semibold">Shipping & Billing</Text>
    </View>
  ), [navigation]);

  // Footer component
  const renderFooter = useCallback(() => (
    <View>
      {/* Add New Address */}
      <TouchableOpacity
        className="border-dashed border-2 border-gray-400 p-4 rounded-lg mb-4 flex items-center"
        onPress={openAddModal}
      >
        <Text className="text-blue-500 font-semibold">
          + Add New Shipping Address
        </Text>
      </TouchableOpacity>

      {/* Personal Info */}
      <View className="bg-gray-100 p-4 rounded-lg mt-3">
        <Text className="font-semibold mb-2">Personal Info</Text>
        <Text className="text-gray-600">
          📍 Bill to the {selectedAddressDetails?.title || "Selected"} address
        </Text>
        <Text className="text-gray-600">
          📞 {selectedAddressDetails?.phone || "01746247923"}
        </Text>
        <Text className="text-gray-600">📧 mohdrashit15@gmail.com</Text>
      </View>

      {/* Continue Button */}
      <TouchableOpacity
        className="bg-blue-500 p-4 rounded-lg mt-6 flex items-center"
        onPress={handleGoToPayment}
      >
        <Text className="text-white font-bold">Go to Payment</Text>
      </TouchableOpacity>
    </View>
  ), [openAddModal, selectedAddressDetails, handleGoToPayment]);

  return (
    <View className="flex-1 bg-white p-4">
      <FlatList
        data={addressList}
        keyExtractor={(item) => item.id}
        renderItem={renderAddressItem}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        showsVerticalScrollIndicator={false}
        // Performance optimizations
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        updateCellsBatchingPeriod={50}
        initialNumToRender={10}
        windowSize={10}
        getItemLayout={(data, index) => ({
          length: 120, // Approximate height of each address item
          offset: 120 * index,
          index,
        })}
      />

      {/* Modal for Add/Edit Address */}
      <Modal
        visible={isModalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <View className="flex-1 justify-center items-center inset-0 bg-black/50">
          {/* Modal Container */}
          <View className="w-4/5 bg-white rounded-lg p-6 shadow-lg relative">
            {/* Close Button */}
            <TouchableOpacity
              onPress={closeModal}
              className="absolute top-4 right-4"
            >
              <Ionicons name="close-circle-outline" size={30} color="black" />
            </TouchableOpacity>

            {/* Modal Content */}
            <View className="mt-10">
              <Text className="text-xl font-bold mb-4 text-center">
                {editingAddress ? "Edit Address" : "Add New Address"}
              </Text>
              
              <Text className="text-black font-semibold mb-3">Title</Text>
              <TextInput
                placeholder="Title (e.g., Home, Office)"
                className="border border-gray-300 rounded-lg p-3 mb-4"
                value={formData.title}
                onChangeText={(text) => handleFormChange('title', text)}
              />
              
              <Text className="text-black font-semibold mb-3">City</Text>
              <TextInput
                placeholder="Location"
                className="border border-gray-300 rounded-lg p-3 mb-4"
                value={formData.location}
                onChangeText={(text) => handleFormChange('location', text)}
              />
              
              <Text className="text-black font-semibold mb-3">Phone</Text>
              <TextInput
                placeholder="Phone (+91)"
                className="border border-gray-300 rounded-lg p-3 mb-4"
                value={formData.phone}
                onChangeText={(text) => handleFormChange('phone', text)}
                keyboardType="phone-pad"
              />
              
              <Text className="text-black font-semibold mb-3">Details</Text>
              <TextInput
                placeholder="More Info (e.g., Street, Landmark)"
                className="border border-gray-300 rounded-lg p-3 mb-4"
                value={formData.details}
                onChangeText={(text) => handleFormChange('details', text)}
                multiline
                numberOfLines={3}
              />
              
              <TouchableOpacity 
                className="bg-blue-500 p-3 rounded-lg items-center"
                onPress={handleSubmitAddress}
              >
                <Text className="text-white font-bold">
                  {editingAddress ? "Update Address" : "Add Address"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default ShippingBillingScreen;