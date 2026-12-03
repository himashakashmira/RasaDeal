import { Tabs } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { COLORS } from "../../constants/theme"

const DashboardLayout = () => {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: COLORS.accent,
                tabBarInactiveTintColor: COLORS.textMuted,
                tabBarStyle: {
                    backgroundColor: "#FFFFFF",
                    borderTopColor: COLORS.border,
                    height: 62,
                    paddingBottom: 8,
                    paddingTop: 6
                },
                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: "700"
                }
            }}
        >
            <Tabs.Screen
                name="home"
                options={{
                    title: "Home",
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons
                            name={focused ? "home" : "home-outline"}
                            size={size}
                            color={color as string}
                        />
                    )
                }}
            />
            <Tabs.Screen
                name="add"
                options={{
                    title: "Post Deal",
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons
                            name={focused ? "add-circle" : "add-circle-outline"}
                            size={size}
                            color={color as string}
                        />
                    )
                }}
            />
            <Tabs.Screen
                name="orders"
                options={{
                    title: "Orders",
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons
                            name={focused ? "receipt" : "receipt-outline"}
                            size={size}
                            color={color as string}
                        />
                    )
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: "Profile",
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons
                            name={focused ? "person" : "person-outline"}
                            size={size}
                            color={color as string}
                        />
                    )
                }}
            />
        </Tabs>
    )
}

export default DashboardLayout