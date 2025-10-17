"use client";

import { useState, useEffect, useRef } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CheckCircle2, XCircle, Loader2, Upload, AlertTriangle, Building, Armchair, BookOpenCheck, FileText, ClipboardCheck } from "lucide-react"; // เพิ่มไอคอนใหม่
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/lib/supabase";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type StudentProfile = {
	id: string;
	firstName: string;
	lastName: string | null;
	enrollmentStatus: string;
	paymentSlipUrl: string | null;
	phase2Document1Url: string | null;
	examRoom: string | null;
	seatNumber: string | null;
	confirmationLetterUrl: string | null;
	enrollmentContractUrl: string | null;
	enrollmentFormUrl: string | null;
};

type DocumentType = 
	| 'paymentSlipUrl' 
	| 'phase2Document1Url' 
	| 'confirmationLetterUrl' 
	| 'enrollmentContractUrl' 
	| 'enrollmentFormUrl';

// ✅  ==== ส่วนที่ 1: แก้ไข Type ของ handleSetStatus ==== ✅
type SettableStatus = 
	| 'INCOMPLETE_DOCS' 
	| 'PASSED_VERIFICATION' 
	| 'AWAITING_USER_ACTION' 
	| 'WAIVED'
	| 'CONFIRMED_PENDING_REVIEW'
	| 'CONFIRMED_NEEDS_CORRECTION'
	| 'CONFIRMED_APPROVED';


export default function DashboardPage() {
	const router = useRouter();
	const { data: session, status } = useSession();
	const [profile, setProfile] = useState<StudentProfile | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [isUploading, setIsUploading] = useState(false);
	const [isSettingStatus, setIsSettingStatus] = useState(false);
	const [phase3Choice, setPhase3Choice] = useState<'confirm' | null>(null);

	const fileInputRefs = {
		paymentSlipUrl: useRef<HTMLInputElement>(null),
		phase2Document1Url: useRef<HTMLInputElement>(null),
		confirmationLetterUrl: useRef<HTMLInputElement>(null),
		enrollmentContractUrl: useRef<HTMLInputElement>(null),
		enrollmentFormUrl: useRef<HTMLInputElement>(null),
	};

	const fetchProfile = async () => {
		try {
			const response = await fetch('/api/profile');
			if (!response.ok) throw new Error('ไม่สามารถดึงข้อมูลโปรไฟล์ได้');
			const data: StudentProfile = await response.json();
			setProfile(data);
		} catch (error) {
			toast.error("เกิดข้อผิดพลาดในการโหลดข้อมูล", { description: (error as Error).message });
		}
	};

	useEffect(() => {
		if (status === 'unauthenticated') { router.push('/login'); }
		if (status === 'authenticated') {
			setIsLoading(true);
			fetchProfile().finally(() => setIsLoading(false));
		}
	}, [status, router]);

	const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>, documentType: DocumentType) => {
		const file = event.target.files?.[0];
		if (!file || !profile) return;
		setIsUploading(true);
		const toastId = toast.loading("กำลังอัปโหลดไฟล์...");
		try {
			const fileExtension = file.name.split('.').pop();
			const randomString = Math.random().toString(36).substring(2, 15);
			// ปรับปรุง filePath ให้มีความเฉพาะเจาะจงขึ้น เพื่อไม่ให้ชื่อซ้ำเมื่ออัปโหลดไฟล์เดิมซ้ำ
			const filePath = `${profile.id}/${documentType}/${randomString}.${fileExtension}`; 
			
			const { error: uploadError } = await supabase.storage.from('pkew').upload(filePath, file, { upsert: true });
			if (uploadError) throw new Error(uploadError.message);
			
			// สร้าง URL สาธารณะ
			const { data: urlData } = supabase.storage.from('pkew').getPublicUrl(filePath);
			const publicUrl = urlData.publicUrl;
			
			// อัปเดต URL ในฐานข้อมูล
			const dbUpdateResponse = await fetch('/api/profile/file', {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ fileUrl: publicUrl, documentType }),
			});
			
			if (!dbUpdateResponse.ok) throw new Error('ไม่สามารถบันทึกข้อมูลไฟล์ได้');
			
			toast.success("อัปโหลดสำเร็จ!", { id: toastId });
			await fetchProfile(); // โหลดโปรไฟล์ใหม่เพื่ออัปเดตสถานะ
		} catch (error) {
			toast.error("เกิดข้อผิดพลาด", { id: toastId, description: (error as Error).message });
		} finally {
			setIsUploading(false);
			// ล้างค่าของ input file เพื่อให้สามารถเลือกไฟล์เดิมซ้ำได้
			if (event.target) event.target.value = '';
		}
	};
	
	const handleSetStatus = async (newStatus: SettableStatus) => {
		setIsSettingStatus(true);
		const toastId = toast.loading("กำลังเปลี่ยนสถานะ...");
		try {
			const response = await fetch('/api/profile/dev-set-status', {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ newStatus }),
			});
			if (!response.ok) {
				const data = await response.json();
				throw new Error(data.message || "ไม่สามารถเปลี่ยนสถานะได้");
			}
			toast.success("เปลี่ยนสถานะสำเร็จ!", { id: toastId });
			await fetchProfile();
			// รีเซ็ต phase3Choice เมื่อเปลี่ยนสถานะ
			setPhase3Choice(null);
		} catch (error) {
			toast.error("เกิดข้อผิดพลาด", { id: toastId, description: (error as Error).message });
		} finally {
			setIsSettingStatus(false);
		}
	};

	const renderEnrollmentStatus = (status: string) => {
		switch (status) {
			case "PENDING_REVIEW": return <Badge className="bg-yellow-400 text-yellow-900 hover:bg-yellow-400/80 text-base py-1 px-3">📝 รอตรวจสอบ (เฟส 2)</Badge>;
			case "PASSED_VERIFICATION": return <Badge className="bg-green-600 text-white hover:bg-green-600/90 text-base py-1 px-3">✅ มีสิทธิ์เข้าสอบ</Badge>;
			case "INCOMPLETE_DOCS": return <Badge variant="destructive" className="text-base py-1 px-3">❌ เอกสารไม่ครบ (เฟส 2)</Badge>;
			case "AWAITING_USER_ACTION": return <Badge className="bg-blue-600 text-white hover:bg-blue-600/90 text-base py-1 px-3">⏳ รอการยืนยันสิทธิ์</Badge>;
			case "CONFIRMED_PENDING_REVIEW": return <Badge className="bg-yellow-500 text-white hover:bg-yellow-500/90 text-base py-1 px-3">🟡 ยืนยันสิทธิ์ (รอตรวจสอบ)</Badge>;
			case "CONFIRMED_NEEDS_CORRECTION": return <Badge variant="destructive" className="text-base py-1 px-3">❗ ยืนยันสิทธิ์ (แก้ไขเอกสาร)</Badge>;
			case "CONFIRMED_APPROVED": return <Badge className="bg-green-700 text-white hover:bg-green-700/90 text-base py-1 px-3">🎉 ยืนยันสิทธิ์สำเร็จ</Badge>;
			case "WAIVED": return <Badge variant="secondary" className="bg-gray-500 text-white hover:bg-gray-600/90 text-base py-1 px-3">🚫 สละสิทธิ์</Badge>;
			default: return <Badge variant="outline" className="text-base py-1 px-3">⚫ ยังไม่ดำเนินการ</Badge>;
		}
	};
	
	if (isLoading) { return <div className="flex justify-center items-center min-h-screen"><Loader2 className="h-16 w-16 animate-spin text-blue-500" /></div>; }
	if (!profile) return null;

	const handleLogout = () => { signOut({ callbackUrl: '/login' }); };

	const DocumentStatus = ({ label, isSubmitted, icon }: { label: string; isSubmitted: boolean; icon: React.ReactNode; }) => {
		return (
			<div className="flex items-center justify-between p-3 border rounded-lg transition-all duration-200"
				 style={{ backgroundColor: isSubmitted ? '#f0fdf4' : '#fef2f2' }} // Green-50 or Red-50 equivalent
			>
				<div className="flex items-center gap-3">
					{icon}
					<span className={`font-medium ${isSubmitted ? 'text-green-700' : 'text-red-700'}`}>{label}</span>
				</div>
				{isSubmitted ? ( <CheckCircle2 className="h-6 w-6 text-green-500 flex-shrink-0" /> ) : ( <XCircle className="h-6 w-6 text-red-500 flex-shrink-0" /> )}
			</div>
		);
	};

	const FileUploadControl = ({ 
		label, 
		documentType, 
		isCorrecting = false 
	}: { 
		label: string, 
		documentType: DocumentType, 
		isCorrecting?: boolean 
	}) => {
		const isSubmitted = !!profile[documentType];
		const icon = isSubmitted ? <FileText className="h-5 w-5 text-green-600" /> : <FileText className="h-5 w-5 text-gray-500" />;

		const handleClick = () => {
			if (fileInputRefs[documentType] && fileInputRefs[documentType].current) {
				fileInputRefs[documentType].current.click();
			}
		};

		return (
			<div className="flex items-center justify-between p-3 border rounded-md bg-white hover:bg-gray-50 transition-colors">
				<div className="flex items-center gap-3">
					{icon}
					<span>
						{isCorrecting ? '(แก้ไข) ' : ''}
						{label}
						{isSubmitted && <span className="text-xs text-green-600 ml-2">(อัปโหลดแล้ว)</span>}
					</span>
				</div>
				<Button size="sm" onClick={handleClick} disabled={isUploading || isSettingStatus} className={`${isSubmitted ? 'bg-indigo-500 hover:bg-indigo-600' : 'bg-blue-500 hover:bg-blue-600'}`}>
					{isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
					{isSubmitted ? "เปลี่ยนไฟล์" : "เลือกไฟล์"}
				</Button>
			</div>
		)
	}
	
	const showPhase3Upload = phase3Choice === 'confirm' || profile.enrollmentStatus === 'CONFIRMED_NEEDS_CORRECTION' || profile.enrollmentStatus === 'CONFIRMED_PENDING_REVIEW' || profile.enrollmentStatus === 'CONFIRMED_APPROVED';

	return (
		<div className="flex justify-center min-h-screen bg-gray-50 p-4 sm:p-8">
			{Object.entries(fileInputRefs).map(([key, ref]) => (
				<input
					key={key}
					type="file"
					ref={ref}
					onChange={(e) => handleFileChange(e, key as DocumentType)}
					className="hidden"
					accept="image/*,.pdf"
				/>
			))}

			<Card className="w-full max-w-3xl shadow-xl">
				<CardHeader className="p-6 border-b">
					<div className="flex justify-between items-center">
						<div>
							<CardTitle className="text-3xl font-bold text-gray-800">แดชบอร์ดผู้สมัคร</CardTitle>
							<CardDescription className="text-lg text-gray-600 mt-1">สวัสดี, **{profile.firstName} {profile.lastName}**</CardDescription>
						</div>
						<Button variant="outline" onClick={handleLogout} className="text-red-500 border-red-500 hover:bg-red-50 hover:text-red-600 transition-colors">ออกจากระบบ</Button>
					</div>
				</CardHeader>

				<CardContent className="p-6 space-y-8">
					
					{/* สถานะการสมัครโดยรวม */}
					<div className="p-4 rounded-xl shadow-inner bg-blue-50 text-center border-2 border-blue-200">
						<h3 className="font-bold text-xl mb-3 text-blue-700">สถานะการสมัครของคุณ</h3>
						{renderEnrollmentStatus(profile.enrollmentStatus)}
					</div>

					{/* --- ส่วนที่ 1: การดำเนินการของเฟส 2 (การสอบ) --- */}
					{['NOT_PROCESSED', 'PENDING_REVIEW', 'INCOMPLETE_DOCS', 'PASSED_VERIFICATION'].includes(profile.enrollmentStatus) && (
						<section className="space-y-6">
							<h2 className="text-2xl font-semibold border-b pb-2 text-gray-700">📄 ขั้นตอนที่ 1: การยืนยันเอกสาร (เฟส 2)</h2>
							
							{/* Alert สำหรับแก้ไขเอกสาร เฟส 2 */}
							{profile.enrollmentStatus === 'INCOMPLETE_DOCS' && (
								<Alert variant="destructive" className="bg-red-50 border-red-300">
									<AlertTriangle className="h-5 w-5" /><AlertTitle>กรุณาแก้ไขเอกสาร</AlertTitle><AlertDescription>เจ้าหน้าที่พบข้อผิดพลาด กรุณาอัปโหลดเอกสารที่ถูกต้องอีกครั้งเพื่อดำเนินการต่อ</AlertDescription>
								</Alert>
							)}

							{/* ข้อมูลการสอบ (แสดงเมื่อผ่านการตรวจสอบแล้ว) */}
							{profile.enrollmentStatus === 'PASSED_VERIFICATION' && (
								<Card className="shadow-md border-green-300 bg-green-50">
									<CardHeader className="p-4 pb-2"><CardTitle className="text-xl text-center text-green-800">ข้อมูลการสอบ ✍️</CardTitle></CardHeader>
									<CardContent className="space-y-3 p-4 pt-2">
										<div className="flex items-center gap-4 p-3 bg-white rounded-lg border">
											<Building className="h-6 w-6 text-indigo-500 flex-shrink-0" />
											<div>
												<p className="text-sm text-gray-500">สถานที่ / ห้องสอบ</p>
												<p className="font-semibold text-gray-800">{profile.examRoom || 'รอการประกาศอย่างเป็นทางการ'}</p>
											</div>
										</div>
										<div className="flex items-center gap-4 p-3 bg-white rounded-lg border">
											<Armchair className="h-6 w-6 text-indigo-500 flex-shrink-0" />
											<div>
												<p className="text-sm text-gray-500">เลขที่นั่งสอบ</p>
												<p className="font-semibold text-gray-800">{profile.seatNumber || 'รอการประกาศอย่างเป็นทางการ'}</p>
											</div>
										</div>
									</CardContent>
								</Card>
							)}

							{/* สถานะเอกสาร เฟส 2 */}
							<div>
								<h3 className="font-semibold mb-3 text-lg text-gray-700">สถานะเอกสารที่ต้องส่ง (เฟส 2)</h3>
								<div className="space-y-3">
									<DocumentStatus 
										label="แบบยืนยันการชำระเงิน" 
										isSubmitted={!!profile.paymentSlipUrl} 
										icon={<BookOpenCheck className="h-5 w-5 text-indigo-500" />}
									/>
									<DocumentStatus 
										label="ใบยืนยันสิทธิ์รอบแรก" 
										isSubmitted={!!profile.phase2Document1Url} 
										icon={<FileText className="h-5 w-5 text-indigo-500" />}
									/>
								</div>
							</div>

							{/* อัปโหลดเอกสาร เฟส 2 */}
							{((profile.enrollmentStatus === 'INCOMPLETE_DOCS') || !profile.paymentSlipUrl || !profile.phase2Document1Url) && (
								<div>
									<h3 className="font-semibold mb-3 text-lg text-gray-700 mt-6">อัปโหลดเอกสาร (เฟส 2)</h3>
									<div className="space-y-3">
										{(!profile.paymentSlipUrl || profile.enrollmentStatus === 'INCOMPLETE_DOCS') && (
											<FileUploadControl 
												label="แบบยืนยันการชำระเงิน" 
												documentType="paymentSlipUrl" 
												isCorrecting={profile.enrollmentStatus === 'INCOMPLETE_DOCS'}
											/>
										)}
										{(!profile.phase2Document1Url || profile.enrollmentStatus === 'INCOMPLETE_DOCS') && (
											<FileUploadControl 
												label="ใบยืนยันสิทธิ์รอบแรก" 
												documentType="phase2Document1Url" 
												isCorrecting={profile.enrollmentStatus === 'INCOMPLETE_DOCS'}
											/>
										)}
									</div>
								</div>
							)}
						</section>
					)}
					
					{/* --- ส่วนที่ 2: การดำเนินการของเฟส 3 (ยืนยันสิทธิ์/สละสิทธิ์) --- */}
					{['AWAITING_USER_ACTION', 'CONFIRMED_NEEDS_CORRECTION', 'CONFIRMED_PENDING_REVIEW', 'CONFIRMED_APPROVED'].includes(profile.enrollmentStatus) && (
						<section className="space-y-6 pt-4">
							<Separator />
							<h2 className="text-2xl font-semibold border-b pb-2 text-gray-700">🏆 ขั้นตอนที่ 2: การยืนยันสิทธิ์ (เฟส 3)</h2>
							
							<Card className="bg-indigo-50 border-indigo-300 shadow-lg">
								<CardHeader className="p-4 pb-2">
									<CardTitle className="text-center text-xl text-indigo-800">การตัดสินใจครั้งสำคัญ</CardTitle>
									<CardDescription className="text-center text-indigo-600">
										{profile.enrollmentStatus === 'AWAITING_USER_ACTION' 
											? "ยินดีด้วย! คุณผ่านการคัดเลือก กรุณาเลือก ยืนยันสิทธิ์ หรือ สละสิทธิ์"
											: "สถานะการยืนยันสิทธิ์"}
									</CardDescription>
								</CardHeader>
								<CardContent className="space-y-4 p-4 pt-2">
									
									{/* ปุ่มเลือกยืนยัน/สละสิทธิ์ */}
									{profile.enrollmentStatus === 'AWAITING_USER_ACTION' && !phase3Choice && (
										<div className="flex gap-4 justify-center">
											<Button className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 text-base" onClick={() => setPhase3Choice('confirm')}>
												✅ ยืนยันสิทธิ์
											</Button>
											<Button variant="destructive" onClick={() => handleSetStatus('WAIVED')} disabled={isSettingStatus} className="px-6 py-2 text-base">
												{isSettingStatus ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null}
												สละสิทธิ์
											</Button>
										</div>
									)}

									{/* Alert สำหรับแก้ไขเอกสาร เฟส 3 */}
									{profile.enrollmentStatus === 'CONFIRMED_NEEDS_CORRECTION' && (
										<Alert variant="destructive" className="bg-red-50 border-red-300">
											<AlertTriangle className="h-5 w-5" />
											<AlertTitle>กรุณาแก้ไขเอกสารยืนยันสิทธิ์</AlertTitle>
											<AlertDescription>เจ้าหน้าที่ต้องการให้คุณแก้ไขเอกสารที่อัปโหลด กรุณาตรวจสอบและอัปโหลดใหม่</AlertDescription>
										</Alert>
									)}

									{/* ส่วนอัปโหลดเอกสาร เฟส 3 */}
									{showPhase3Upload && (
										<div>
											<h3 className="font-semibold mb-3 text-center text-lg text-indigo-800">
												{profile.enrollmentStatus === 'CONFIRMED_NEEDS_CORRECTION' ? 'อัปโหลดเอกสาร (แก้ไข)' : 'เอกสารเพื่อยืนยันสิทธิ์'}
											</h3>
											<div className="space-y-3">
												<FileUploadControl label="หนังสือยืนยันสิทธิ์" documentType="confirmationLetterUrl" isCorrecting={profile.enrollmentStatus === 'CONFIRMED_NEEDS_CORRECTION'} />
												<FileUploadControl label="สัญญามอบตัว" documentType="enrollmentContractUrl" isCorrecting={profile.enrollmentStatus === 'CONFIRMED_NEEDS_CORRECTION'} />
												<FileUploadControl label="ใบมอบตัว" documentType="enrollmentFormUrl" isCorrecting={profile.enrollmentStatus === 'CONFIRMED_NEEDS_CORRECTION'} />
											</div>
										</div>
									)}

									{/* ปุ่มส่งเอกสาร/รอตรวจสอบ */}
									{showPhase3Upload && profile.confirmationLetterUrl && profile.enrollmentContractUrl && profile.enrollmentFormUrl && 
										(profile.enrollmentStatus === 'AWAITING_USER_ACTION' || profile.enrollmentStatus === 'CONFIRMED_NEEDS_CORRECTION') && (
										<div className="text-center pt-4">
											<Button 
												className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-2 text-base" 
												onClick={() => handleSetStatus('CONFIRMED_PENDING_REVIEW')}
												disabled={isSettingStatus || isUploading}
											>
												{isSettingStatus ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <ClipboardCheck className="mr-2 h-4 w-4" />}
												ส่งเอกสารยืนยันสิทธิ์
											</Button>
											<p className="text-xs text-gray-500 mt-2">เมื่อส่งแล้ว สถานะจะเปลี่ยนเป็น 'ยืนยันสิทธิ์ (รอตรวจสอบ)'</p>
										</div>
									)}
								</CardContent>
							</Card>
						</section>
					)}
					
					{/* --- ส่วนที่ 3: สถานะสุดท้าย --- */}
					{/* ยืนยันสิทธิ์สำเร็จ */}
					{profile.enrollmentStatus === 'CONFIRMED_APPROVED' && (
						<Alert className="bg-green-100 border-green-400 text-green-800 shadow-lg" >
							<CheckCircle2 className="h-5 w-5" />
							<AlertTitle className="font-bold text-lg">ยืนยันสิทธิ์เรียบร้อย 🎉</AlertTitle>
							<AlertDescription>คุณได้ดำเนินการยืนยันสิทธิ์เสร็จสิ้นแล้ว ยินดีต้อนรับสู่ครอบครัว!</AlertDescription>
						</Alert>
					)}
					{/* สละสิทธิ์เรียบร้อย */}
					{profile.enrollmentStatus === 'WAIVED' && (
						<Alert variant="destructive" className="bg-gray-200 border-gray-400 text-gray-700 shadow-lg">
							<AlertTriangle className="h-5 w-5" />
							<AlertTitle className="font-bold text-lg">สละสิทธิ์เรียบร้อย</AlertTitle>
							<AlertDescription>คุณได้ดำเนินการสละสิทธิ์เสร็จสิ้นแล้ว</AlertDescription>
						</Alert>
					)}
					
					{/* --- ส่วนเครื่องมือสำหรับทดสอบ (สำหรับนักพัฒนา) --- */}
					<div className="space-y-4 pt-6">
						<Separator />
						<div className="text-center"><h3 className="text-sm font-medium text-gray-500">⚙️ เครื่องมือสำหรับทดสอบ (Dev Only)</h3></div>
						<div className="flex gap-2 justify-center flex-wrap">
							<Button variant="outline" size="sm" onClick={() => handleSetStatus('INCOMPLETE_DOCS')} disabled={isSettingStatus || isUploading} className="text-red-600 border-red-300">จำลอง: ไม่ครบ (เฟส 2)</Button>
							<Button variant="outline" size="sm" onClick={() => handleSetStatus('PASSED_VERIFICATION')} disabled={isSettingStatus || isUploading} className="text-green-600 border-green-300">จำลอง: ผ่าน (เฟส 2)</Button>
							<Button variant="outline" size="sm" onClick={() => handleSetStatus('AWAITING_USER_ACTION')} disabled={isSettingStatus || isUploading} className="text-blue-600 border-blue-300">จำลอง: รอเลือก (เฟส 3)</Button>
							<Separator orientation="vertical" className="h-auto mx-1" />
							<Button variant="destructive" size="sm" onClick={() => handleSetStatus('CONFIRMED_NEEDS_CORRECTION')} disabled={isSettingStatus || isUploading}>จำลอง: แก้ไข (เฟส 3)</Button>
							<Button className="bg-yellow-500 hover:bg-yellow-600 text-white" size="sm" onClick={() => handleSetStatus('CONFIRMED_PENDING_REVIEW')} disabled={isSettingStatus || isUploading}>จำลอง: รอตรวจ (เฟส 3)</Button>
							<Button className="bg-green-700 hover:bg-green-800 text-white" size="sm" onClick={() => handleSetStatus('CONFIRMED_APPROVED')} disabled={isSettingStatus || isUploading}>จำลอง: สำเร็จ (เฟส 3)</Button>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}