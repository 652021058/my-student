"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Checkbox } from "@/components/ui/checkbox";

// ✅ สร้าง schema พร้อมเงื่อนไข 4 ตัว (ไม่ได้เปลี่ยนแปลง)
const formSchema = z.object({
  citizenId: z.string().length(13, "เลขบัตรประชาชนต้องมี 13 หลัก"),
  laserCode: z.string().length(12, "รหัสหลังบัตรประชาชนต้องมี 12 หลัก").optional().or(z.literal("")),
  firstName: z.string().min(2, "กรุณากรอกชื่อจริง"),
  lastName: z.string().min(2, "กรุณากรอกนามสกุล"),
  dateOfBirth: z.string().min(1, "กรุณาเลือกวันเกิด"),
  schoolProvince: z.string().min(1, "กรุณาเลือกจังหวัด"),
  schoolName: z.string().min(1, "กรุณากรอกชื่อโรงเรียน"),
  email: z.string().email("รูปแบบอีเมลไม่ถูกต้อง"),
  password: z.string().min(8, "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร"),
  gpaTotal: z
    .string()
    .refine(
      (val) =>
        !isNaN(parseFloat(val)) &&
        parseFloat(val) >= 3.0 &&
        parseFloat(val) <= 4.0,
      "GPA ต้องอยู่ระหว่าง 3.00 - 4.00"
    ),
  gpaMath: z
    .string()
    .refine(
      (val) =>
        !isNaN(parseFloat(val)) &&
        parseFloat(val) >= 3.0 &&
        parseFloat(val) <= 4.0,
      "GPA ต้องอยู่ระหว่าง 3.00 - 4.00"
    ),
  gpaScience: z
    .string()
    .refine(
      (val) =>
        !isNaN(parseFloat(val)) &&
        parseFloat(val) >= 3.0 &&
        parseFloat(val) <= 4.0,
      "GPA ต้องอยู่ระหว่าง 3.00 - 4.00"
    ),
  terms1: z.boolean().refine((val) => val === true, {
    message: "กรุณายอมรับเงื่อนไขนี้",
  }),
  terms2: z.boolean().refine((val) => val === true, {
    message: "กรุณายอมรับเงื่อนไขนี้",
  }),
  terms3: z.boolean().refine((val) => val === true, {
    message: "กรุณายอมรับเงื่อนไขนี้",
  }),
  terms4: z.boolean().refine((val) => val === true, {
    message: "กรุณายอมรับเงื่อนไขนี้",
  }),
});

export default function SignupPage() {
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      citizenId: "",
      laserCode: "",
      firstName: "",
      lastName: "",
      dateOfBirth: "",
      schoolProvince: "",
      schoolName: "",
      email: "",
      password: "",
      gpaTotal: "",
      gpaMath: "",
      gpaScience: "",
      terms1: false,
      terms2: false,
      terms3: false,
      terms4: false,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          gpaTotal: parseFloat(values.gpaTotal),
          gpaMath: parseFloat(values.gpaMath),
          gpaScience: parseFloat(values.gpaScience),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "เกิดข้อผิดพลาดในการสมัคร");
      }

      toast.success("สำเร็จ! 🎉", {
        description:
          "คุณได้สมัครสมาชิกเรียบร้อยแล้ว, กำลังกลับไปหน้า Login...",
      });

      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch (error: any) {
      toast.error("เกิดข้อผิดพลาด 😥", { description: error.message });
    }
  }

  // ✅ ตรวจว่าเงื่อนไขครบทั้ง 4 หรือยัง
  const allTermsAccepted =
    form.watch("terms1") &&
    form.watch("terms2") &&
    form.watch("terms3") &&
    form.watch("terms4");

  return (
    // เปลี่ยนพื้นหลังเป็น gradient
    <div className="flex justify-center items-center min-h-screen p-4 bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100">
      <Card className="w-full max-w-3xl shadow-2xl border-none animate-fade-in-up">
        <CardHeader className="text-center border-b border-gray-200 pb-4 bg-white rounded-t-lg">
          <CardTitle className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 drop-shadow-md">
            ลงทะเบียนเข้าสู่ระบบ 🚀
          </CardTitle>
          <p className="text-gray-600 mt-2 text-lg">
            สำหรับนักเรียนที่สนใจสมัครสอบคัดเลือกเข้าโรงเรียน
          </p>
        </CardHeader>
        <CardContent className="pt-6 bg-white rounded-b-lg">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              {/* === ข้อมูลส่วนตัวและบัญชี === */}
              <div>
                <h2 className="text-2xl font-bold mb-4 text-purple-700 border-b-2 border-purple-200 pb-2 flex items-center gap-2">
                  ข้อมูลส่วนตัว <span className="text-xl">👤</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                  {/* citizenId */}
                  <FormField
                    control={form.control}
                    name="citizenId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>เลขประจำตัวประชาชน</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="xxxxxxxxxxxxx"
                            {...field}
                            maxLength={13}
                            inputMode="numeric"
                            className="focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {/* laserCode */}
                  <FormField
                    control={form.control}
                    name="laserCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>รหัสหลังบัตรประชาชน (Laser Code)</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="เช่น AB1234567890"
                            {...field}
                            maxLength={12}
                            className="focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {/* firstName */}
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ชื่อจริง</FormLabel>
                        <FormControl>
                          <Input placeholder="ชื่อ" {...field} className="focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {/* lastName */}
                  <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>นามสกุล</FormLabel>
                        <FormControl>
                          <Input placeholder="นามสกุล" {...field} className="focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {/* dateOfBirth */}
                  <FormField
                    control={form.control}
                    name="dateOfBirth"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>วัน/เดือน/ปีเกิด</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} className="focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* === ข้อมูลโรงเรียนและ GPAX === */}
              <div>
                <h2 className="text-2xl font-bold mb-4 text-purple-700 border-b-2 border-purple-200 pb-2 flex items-center gap-2">
                  ข้อมูลการศึกษา <span className="text-xl">🏫</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                  {/* schoolProvince */}
                  <FormField
                    control={form.control}
                    name="schoolProvince"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>จังหวัดของโรงเรียน</FormLabel>
                        <FormControl>
                          <Input placeholder="จังหวัด" {...field} className="focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {/* schoolName */}
                  <FormField
                    control={form.control}
                    name="schoolName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ชื่อโรงเรียนที่กำลังศึกษา</FormLabel>
                        <FormControl>
                          <Input placeholder="ชื่อโรงเรียน" {...field} className="focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <h3 className="text-xl font-semibold mt-6 mb-3 text-pink-600 flex items-center gap-2">
                  ผลการเรียน (GPAX ม.3 ) <span className="text-lg">📊</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-4">
                  {/* gpaTotal */}
                  <FormField
                    control={form.control}
                    name="gpaTotal"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>GPAX รวม</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="3.00 - 4.00"
                            {...field}
                            className="focus:border-pink-400 focus:ring-1 focus:ring-pink-400 transition-all"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {/* gpaMath */}
                  <FormField
                    control={form.control}
                    name="gpaMath"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>GPAX คณิตศาสตร์</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="3.00 - 4.00"
                            {...field}
                            className="focus:border-pink-400 focus:ring-1 focus:ring-pink-400 transition-all"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {/* gpaScience */}
                  <FormField
                    control={form.control}
                    name="gpaScience"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>GPAX วิทยาศาสตร์</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="3.00 - 4.00"
                            {...field}
                            className="focus:border-pink-400 focus:ring-1 focus:ring-pink-400 transition-all"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* === ข้อมูลบัญชีผู้ใช้งาน === */}
              <div>
                <h2 className="text-2xl font-bold mb-4 text-purple-700 border-b-2 border-purple-200 pb-2 flex items-center gap-2">
                  ข้อมูลบัญชีผู้ใช้งาน <span className="text-xl">🔑</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                  {/* email */}
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>อีเมล</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="example@email.com"
                            {...field}
                            className="focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {/* password */}
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>รหัสผ่าน</FormLabel>
                        <FormControl>
                          <Input type="password" {...field} className="focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* === เงื่อนไข 4 ตัว === */}
              <div className="space-y-4 border rounded-xl p-6 bg-gradient-to-r from-blue-50 to-purple-50 shadow-lg border-blue-200">
                <h3 className="font-extrabold text-xl text-blue-800 flex items-center gap-2">
                  ข้อตกลงและเงื่อนไขการสมัคร <span className="text-lg">✅</span>
                </h3>

                {[
                  {
                    name: "terms1",
                    desc: "ข้าพเจ้าได้ศึกษาและรับทราบเงื่อนไขตามประกาศโรงเรียนมหิดลวิทยานุสรณ์ โรงเรียนวิทยาศาสตร์จุฬาภรณราชวิทยาลัย โครงการห้องเรียนวิทยาศาสตร์ในโรงเรียน โดยการกำกับดูแลของมหาวิทยาลัย (โครงการ วมว.) โครงการพัฒนาและส่งเสริมผู้มีความสามารถพิเศษทางวิทยาศาสตร์และเทคโนโลยี (โครงการ พสวท.) เรื่อง เกี่ยวกับการสอบคัดเลือกนักเรียนเข้าเป็นนักเรียนชั้นมัธยมศึกษาปีที่ 4 ปีการศึกษา 2569",
                  },
                  {
                    name: "terms2",
                    desc: "ข้าพเจ้ารับทราบว่าการใช้เอกสารหรือข้อมูลอันเป็นเท็จในการสมัครสอบคัดเลือกจะถูกตัดสิทธิ์ในการสอบคัดเลือกเข้าโรงเรียนมหิดลวิทยานุสรณ์และอาจถูกดำเนินคดีตามกฎหมาย พร้อมขอรับรองว่าข้อมูลข้างต้นเป็นจริงทุกประการ",
                  },
                  {
                    name: "terms3",
                    desc: "ข้าพเจ้ายอมรับเงื่อนไขว่าการแก้ไขข้อมูลเลขประจำตัวประชาชน, อีเมล, โรงเรียน และผลการเรียน หลังจากการยืนยันข้อมูลแล้วไม่สามารถกระทำได้ หากข้าพเจ้าประสงค์แก้ไขข้อมูล ข้าพเจ้ายินดีดำเนินการชำระเงินค่าธรรมเนียมการสมัครสอบเพื่อยกเลิกการสมัครสอบครั้งนี้ ในการขอสิทธิ์การสมัครใหม่อีกครั้ง",
                  },
                  {
                    name: "terms4",
                    // ✅ ใช้ HTML span และ tailwind สีฟ้า
                    desc: `ข้าพเจ้าได้ศึกษาและรับทราบ 
      <span class="text-purple-700 font-bold underline cursor-pointer hover:text-purple-900 transition-colors">นโยบายคุ้มครองข้อมูลส่วนบุคคล (Privacy Policy)</span> 
      และ 
      <span class="text-purple-700 font-bold underline cursor-pointer hover:text-purple-900 transition-colors">นโยบายความเป็นส่วนตัว (Privacy Notice)</span> 
      ของ โรงเรียนมหิดลวิทยานุสรณ์`,
                  },
                ].map((term) => (
                  <FormField
                    key={term.name}
                    control={form.control}
                    name={term.name as keyof z.infer<typeof formSchema>}
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 rounded-lg p-3 hover:bg-white transition-colors duration-200 ease-in-out cursor-pointer">
                        <FormControl>
                          <Checkbox
                            checked={!!field.value}
                            onCheckedChange={field.onChange}
                            // ปรับสี Checkbox เป็นสีม่วง
                            className="h-5 w-5 border-2 border-purple-500 data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600 mt-0.5 shadow-sm"
                          />
                        </FormControl>
                        <div className="leading-snug space-y-1">
                          {/* ✅ ใช้ dangerouslySetInnerHTML */}
                          <FormDescription
                            className="text-gray-700 text-sm"
                            dangerouslySetInnerHTML={{ __html: term.desc }}
                          />
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />
                ))}
              </div>

              {/* === ปุ่ม === */}
              <div className="space-y-4 pt-4">
                <Button
                  type="submit"
                  className="w-full h-12 text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg transform hover:-translate-y-1"
                  disabled={form.formState.isSubmitting || !allTermsAccepted}
                >
                  {form.formState.isSubmitting ? (
                    <span className="flex items-center">
                      <svg
                        className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      กำลังดำเนินการ...
                    </span>
                  ) : (
                    "ยืนยันการสมัครและลงทะเบียน ✨"
                  )}
                </Button>

                <Button
                  asChild
                  type="button"
                  variant="outline"
                  className="w-full h-10 border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors duration-200"
                >
                  <Link href="/login">กลับไปหน้าเข้าสู่ระบบ</Link>
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}