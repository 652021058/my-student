"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Loader2, Fingerprint, Lock, LogIn } from "lucide-react";
// สมมติว่ามีการนำเข้า component จาก shadcn/ui
// import { Button } from "@/components/ui/button";
// import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
// import { Input } from "@/components/ui/input";
// import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
// import { toast } from "sonner";
// เนื่องจากผมไม่สามารถเข้าถึงไฟล์ components/ui/button ได้ ผมจะสร้าง mock component ที่ใช้ Tailwind CSS เท่านั้น
// เพื่อให้โค้ดนี้สามารถรันได้ด้วยตัวเองในสภาพแวดล้อมจำลอง (Single File Mandate)

// Mock Components
const Button = ({ children, className, ...props }: { children: React.ReactNode; className?: string; [key: string]: any }) => (
  <button className={`flex items-center justify-center px-4 py-2 font-medium text-white rounded-lg focus:outline-none focus:ring-4 focus:ring-offset-2 ${className}`} {...props}>
    {children}
  </button>
);

const Input = ({ className, ...props }: { className?: string; [key: string]: any }) => (
  <input className={`flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-50 dark:ring-offset-gray-950 dark:placeholder:text-gray-400 dark:focus-visible:ring-gray-300 ${className}`} {...props} />
);

const Card = ({ children, className, ...props }: { children: React.ReactNode; className?: string; [key: string]: any }) => (
  <div className={`rounded-xl border bg-white text-gray-950 shadow-sm dark:border-gray-800 dark:bg-gray-950 dark:text-gray-50 ${className}`}>
    {children}
  </div>
);

const CardHeader = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={`flex flex-col space-y-1.5 p-6 ${className}`}>{children}</div>;
const CardTitle = ({ children, className }: { children: React.ReactNode; className?: string }) => <h3 className={`text-2xl font-semibold leading-none tracking-tight ${className}`}>{children}</h3>;
const CardDescription = ({ children, className }: { children: React.ReactNode; className?: string }) => <p className={`text-sm text-gray-500 dark:text-gray-400 ${className}`}>{children}</p>;
const CardContent = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={`p-6 pt-0 ${className}`}>{children}</div>;

const Form = ({ children, ...props }: { children: React.ReactNode; [key: string]: any }) => <form {...props}>{children}</form>;
// FormField ถูกลบออกเนื่องจากทำให้เกิด TypeError: Objects are not valid as a React child
// const FormField = ({ render }) => render({ field: {} }); // Simplified mock for FormField
const FormItem = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={`space-y-2 ${className}`}>{children}</div>;
const FormLabel = ({ children, className }: { children: React.ReactNode; className?: string }) => <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${className}`}>{children}</label>;
const FormControl = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={className}>{children}</div>;
const FormMessage = ({ children, className }: { children: React.ReactNode; className?: string }) => <p className={`text-sm font-medium ${className}`}>{children}</p>;

// Mock toast and hooks for self-contained runnable code
const toast = {
    success: (title: any, options: any) => console.log(`TOAST SUCCESS: ${title} - ${options.description}`),
    error: (title: any, options: any) => console.log(`TOAST ERROR: ${title} - ${options.description}`),
};

// The actual component uses React.useState and the necessary imports
import React from 'react';

// Schema สำหรับการตรวจสอบความถูกต้องของข้อมูล
const formSchema = z.object({
  citizenId: z.string()
    .length(13, "เลขบัตรประชาชนต้องมี 13 หลัก")
    .regex(/^[0-9]+$/, "เลขบัตรประชาชนต้องเป็นตัวเลขเท่านั้น"),
  password: z.string().min(6, "รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร"),
});

export default function LoginPage() {
  const router = useRouter();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      citizenId: "",
      password: "",
    },
    mode: "onTouched",
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      // START: Call next-auth sign-in (Mocked)
      const result = await signIn("credentials", {
        redirect: false,
        citizenId: values.citizenId,
        password: values.password,
      });

      if (result?.error) {
        toast.error("เข้าสู่ระบบล้มเหลว 🙁", {
          description: "เลขบัตรประชาชนหรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง",
          style: { backgroundColor: '#fef2f2', color: '#ef4444', borderColor: '#fca5a5' }
        });
      } else {
        toast.success("สำเร็จ! 🎉 ยินดีต้อนรับ", {
          description: "เข้าสู่ระบบเรียบร้อยแล้ว",
          style: { backgroundColor: '#f0fdf4', color: '#10b981', borderColor: '#6ee7b7' }
        });
        router.push('/dashboard');
      }
      // END: Call next-auth sign-in
    } catch (error) {
      console.error("Login Error:", error);
      toast.error("เกิดข้อผิดพลาด ⚠️", {
        description: "เกิดข้อผิดพลาดที่ไม่คาดคิด กรุณาลองใหม่อีกครั้ง",
      });
    }
  }

  const { isSubmitting } = form.formState;

  // --- START: การปรับปรุง Style ให้ตรงกับรูปภาพ ---
  return (
    // ปรับพื้นหลังให้เป็นไล่ระดับสีอ่อนๆ สบายตา
    <div className="flex justify-center items-center min-h-screen p-4" 
      style={{ background: 'linear-gradient(135deg, #e0f7fa 0%, #f3e5f5 100%)' }}>
      
      {/* ปรับ Card ให้ดูทันสมัยและใช้โทนสีม่วง/ชมพูในการเน้นขอบบน */}
      <Card className="w-full max-w-md shadow-2xl transition-transform duration-300 hover:scale-[1.01] border-t-8 rounded-xl overflow-hidden"
          style={{ borderTopColor: '#9A3AFE' }} // ใช้สีม่วงเข้มจาก Gradient เป็นขอบด้านบน
      >
        
        {/* Card Header ที่ใช้สีม่วงเป็นจุดเด่น */}
        <CardHeader className="text-center space-y-2 p-6 bg-white dark:bg-gray-800">
          <div className="flex justify-center mb-2">
            {/* ไอคอนเข้าสู่ระบบ ใช้สีม่วงหลัก */}
            <LogIn className="h-10 w-10 text-purple-600 dark:text-purple-400 animate-pulse" /> 
          </div>
          {/* ปรับสี Title เป็นสีม่วงเข้ม */}
          <CardTitle className="text-3xl font-extrabold text-indigo-700 dark:text-indigo-50 tracking-wide">
            เข้าสู่ระบบ <span className="text-purple-500">สำหรับผู้ใช้งาน</span>
          </CardTitle>
          <CardDescription className="text-md text-gray-600 dark:text-gray-400">
            โปรดกรอกข้อมูลประจำตัวของคุณเพื่อเข้าสู่ระบบ
          </CardDescription>
        </CardHeader>
        
        <CardContent className="p-8 bg-white dark:bg-gray-900">
          {/* NOTE: ลบ <FormField> ออกแล้วใช้ <FormItem> โดยตรงเพื่อแก้ไข TypeError */}
          <Form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            
            {/* ฟิลด์ เลขประจำตัวประชาชน */}
            <FormItem>
              <FormLabel className="font-semibold text-indigo-600 dark:text-indigo-400 flex items-center">
                <Fingerprint className="w-4 h-4 mr-2 text-purple-500" /> เลขประจำตัวประชาชน
              </FormLabel>
              <FormControl>
                <div className="relative">
                  <Input
                    placeholder="xxxxxxxxxxxxx"
                    value={form.watch('citizenId')}
                    maxLength={13}
                    type="tel"
                    // ปรับ style input ให้มีขอบมนและโฟกัสเป็นสีม่วง
                    className="h-12 text-base tracking-widest pl-10 border-gray-300 rounded-lg focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 transition-colors"
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      const value = e.target.value.replace(/[^0-9]/g, '');
                      form.setValue('citizenId', value, { shouldValidate: true, shouldDirty: true });
                    }}
                  />
                  <Fingerprint className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                </div>
              </FormControl>
              <FormMessage className="text-red-500 text-sm italic">
                {form.getValues('citizenId').length > 0 && form.getValues('citizenId').length !== 13 && "เลขบัตรประชาชนต้องมี 13 หลัก"}
              </FormMessage>
            </FormItem>
            
            {/* ฟิลด์ รหัสผ่าน */}
            <FormItem>
              <FormLabel className="font-semibold text-indigo-600 dark:text-indigo-400 flex items-center">
                <Lock className="w-4 h-4 mr-2 text-purple-500" /> รหัสผ่าน
              </FormLabel>
              <FormControl>
                <div className="relative">
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={form.watch('password')}
                    // ปรับ style input ให้มีขอบมนและโฟกัสเป็นสีม่วง
                    className="h-12 text-base pl-10 border-gray-300 rounded-lg focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 transition-colors"
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setValue('password', e.target.value, { shouldValidate: true, shouldDirty: true })}
                  />
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                </div>
              </FormControl>
              <FormMessage className="text-red-500 text-sm italic">
                {form.getValues('password').length > 0 && form.getValues('password').length < 6 && "รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร"}
              </FormMessage>
            </FormItem>
            
            {/* ปุ่มเข้าสู่ระบบ - ใช้ Gradient สีน้ำเงิน-ม่วง ตามรูปภาพ */}
            <Button
              type="submit"
              // ปรับ class ให้ใช้ความหนาของปุ่ม และเพิ่ม group/relative/overflow-hidden สำหรับ hover effect
              className="w-full h-12 text-lg font-bold transition-all duration-300 shadow-lg hover:shadow-2xl mt-8 disabled:bg-gray-400 disabled:dark:bg-gray-600 rounded-xl group relative overflow-hidden"
              style={{
                // ใช้สี Gradient น้ำเงิน-ม่วง ที่สดใส
                background: 'linear-gradient(to right, #4C70F3 0%, #9A3AFE 100%)',
                border: 'none', 
                color: 'white'
              }}
              disabled={isSubmitting || !form.formState.isValid}
            >
              {/* Overlay สำหรับ hover effect: มืดลงเล็กน้อยเมื่อเมาส์ชี้ */}
              <span className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity duration-300"></span>
              
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin relative z-10" />
                  <span className="relative z-10">กำลังตรวจสอบข้อมูล...</span>
                </>
              ) : (
                <span className="relative z-10">เข้าสู่ระบบ</span>
              )}
            </Button>
          </Form>
          
          {/* ลิงก์สมัครสมาชิก - ใช้สีม่วงเป็นสีลิงก์ */}
          <div className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
            <span className="mr-1">ยังไม่มีบัญชีใช่ไหม?</span>
            {/* ในสภาพแวดล้อมจริงจะใช้ <Link> จาก next/link */}
            <a
              href="/signup" 
              className="font-bold text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300 underline underline-offset-4 transition-colors hover:tracking-wider"
            >
              สมัครสมาชิกที่นี่
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
  // --- END: การปรับปรุง Style ให้ตรงกับรูปภาพ ---
}
