import { Platform } from "react-native"
import * as Notifications from "expo-notifications"

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false
    })
})

// show local notification on phone
export const sendNotify = async (title: string, body: string) => {
    try {
        const { status } = await Notifications.requestPermissionsAsync()
        if (status !== "granted") return

        if (Platform.OS === "android") {
            try {
                await Notifications.setNotificationChannelAsync("default", {
                    name: "Default",
                    importance: Notifications.AndroidImportance.MAX
                })
            } catch {}
        }

        await Notifications.scheduleNotificationAsync({
            content: { title, body, sound: true },
            trigger: null
        })
    } catch (err) {
        console.log("Notify skipped:", err)
    }
}

// EmailJS keys (replace with your free EmailJS account IDs)
const EMAILJS_SERVICE_ID = "service_c2a3xve"
const EMAILJS_TEMPLATE_ID = "template_yeazx9t"
const EMAILJS_PUBLIC_KEY = "i3IRn38JtVetipYVs"

// send confirmation email when order reserved
export const sendOrderEmail = async (
    toEmail: string,
    userName: string,
    dealTitle: string,
    shopName: string,
    price: number,
    pickupTime: string,
    pickupCode: string
) => {
    try {
        if (!toEmail || EMAILJS_SERVICE_ID === "YOUR_SERVICE_ID") return

        await fetch("https://api.emailjs.com/api/v1.0/email/send", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                service_id: EMAILJS_SERVICE_ID,
                template_id: EMAILJS_TEMPLATE_ID,
                user_id: EMAILJS_PUBLIC_KEY,
                template_params: {
                    to_email: toEmail,
                    user_name: userName,
                    deal_title: dealTitle,
                    shop_name: shopName,
                    price: `Rs. ${price}`,
                    pickup_time: pickupTime,
                    pickup_code: pickupCode
                }
            })
        })
    } catch (err) {
        console.log("Email error:", err)
    }
}