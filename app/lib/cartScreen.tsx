import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  TextInput,
} from "react-native";
import CartItem from "@/app/lib/cartitem";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "expo-router";
import { router } from "expo-router";
import { useCart } from "../../context/CartContext"; // Import the cart context

const cartScreen = () => {
  const navigation = useNavigation();
  
  // Use cart context instead of static items
  const { state, clearCart } = useCart();
  const { items, subtotal, totalDiscount, totalItems } = state;

  // Calculate the final price after discount
  const deliveryFee = 5.0;
  const finalPrice = subtotal - totalDiscount + deliveryFee;

  // Handle empty cart
  if (items.length === 0) {
    return (
      <View className="flex-1 bg-gray-100">
        {/* Header */}
        <View className="flex-row justify-between items-center p-4 bg-white shadow">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="border border-gray-200 rounded-full p-2"
          >
            <Ionicons name="arrow-back-outline" size={20} color="black" />
          </TouchableOpacity>
          <Text className="text-xl font-bold">My cart</Text>
          <TouchableOpacity className="border border-gray-200 rounded-full p-2">
            <Ionicons
              name="ellipsis-horizontal-outline"
              size={20}
              color="black"
            />
          </TouchableOpacity>
        </View>

        {/* Empty Cart Message */}
        <View className="flex-1 justify-center items-center">
          <Ionicons name="cart-outline" size={80} color="#gray" />
          <Text className="text-xl font-bold mt-4 text-gray-600">Your cart is empty</Text>
          <Text className="text-gray-500 mt-2 text-center px-4">
            Add some items to your cart to see them here
          </Text>
          <TouchableOpacity
            className="mt-6 bg-blue-500 px-6 py-3 rounded-lg"
            onPress={() => router.back()}
          >
            <Text className="text-white font-semibold">Continue Shopping</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-100">
      {/* Header */}
      <View className="flex-row justify-between items-center p-4 bg-white shadow">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="border border-gray-200 rounded-full p-2"
        >
          <Ionicons name="arrow-back-outline" size={20} color="black" />
        </TouchableOpacity>
        <View className="flex-row items-center">
          <Text className="text-xl font-bold">My cart</Text>
          {totalItems > 0 && (
            <View className="bg-red-500 rounded-full w-6 h-6 justify-center items-center ml-2">
              <Text className="text-white text-xs font-bold">{totalItems}</Text>
            </View>
          )}
        </View>
        <TouchableOpacity className="border border-gray-200 rounded-full p-2">
            <Ionicons
              name="ellipsis-horizontal-outline"
              size={20}
              color="black"
            />
          </TouchableOpacity>
      </View>

      {/* Cart Items */}
      <FlatList
        data={items}
        keyExtractor={(item) => `${item.id}-${item.selectedVariant}`}
        renderItem={({ item }) => <CartItem {...item} />}
        contentContainerStyle={{ paddingBottom: 10 }}
        showsVerticalScrollIndicator={false}
      />

      {/* Content below FlatList */}
      <View className="bg-white p-5">
        {/* Promo Code Section */}
        <View className="flex-row items-center justify-between bg-gray-100 p-3 rounded-lg">
          <TextInput
            placeholder="Enter promo code"
            editable={false}
            value="ADJ3AK"
            className="text-lg font-semibold text-gray-800"
          />
          <View className="flex flex-row">
            <Text className="text-blue-500 font-medium pr-2">
              Promocode applied
            </Text>
            <Ionicons
              name="checkmark-circle-outline"
              size={20}
              color="#3b82f6"
            />
          </View>
        </View>

        {/* Price Breakdown */}
        <View className="mt-5 space-y-3">
          <View className="flex-row justify-between">
            <Text className="text-gray-600">Subtotal ({totalItems} items):</Text>
            <Text className="text-gray-800 font-semibold">
              ${subtotal.toFixed(2)}
            </Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-gray-600">Delivery Fee:</Text>
            <Text className="text-gray-800 font-semibold">
              ${deliveryFee.toFixed(2)}
            </Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-gray-600">Discount:</Text>
            <Text className="text-green-600 font-semibold">
              -${totalDiscount.toFixed(2)}
            </Text>
          </View>
          <View className="h-[1px] bg-gray-300 my-2" />
          <View className="flex-row justify-between">
            <Text className="text-lg font-bold">Total:</Text>
            <Text className="text-lg font-bold">
              ${finalPrice.toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Checkout Button */}
        <TouchableOpacity
          className="mt-5 bg-blue-500 rounded-lg p-4"
          onPress={() => router.push("/billing")}
        >
          <Text className="text-white text-center font-semibold text-lg">
            Checkout for ${finalPrice.toFixed(2)}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default cartScreen;