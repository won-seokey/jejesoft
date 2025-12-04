"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcrypt"));
// Prisma Client 인스턴스 생성
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Seeding started...');
    // 1. 기본 근무 시간 설정 (CompanySetting)
    const setting = await prisma.companySetting.upsert({
        where: { id: 1 },
        update: {},
        create: {
            startWorkTime: '09:00',
            endWorkTime: '18:00',
        },
    });
    console.log(`Upserted company setting: ${setting.startWorkTime} - ${setting.endWorkTime}`);
    // 2. 테스트용 팀 생성 (Team)
    const devTeam = await prisma.team.upsert({
        where: { name: '개발팀' },
        update: {},
        create: {
            name: '개발팀',
        },
    });
    console.log(`Upserted team: ${devTeam.name}`);
    // 3. 사용자 비밀번호 해싱
    const hashedPassword = await bcrypt.hash('1234', 10);
    // 4. 사용자 생성 (Users)
    const admin = await prisma.user.upsert({
        where: { email: 'admin@test.com' },
        update: {},
        create: {
            email: 'admin@test.com',
            password: hashedPassword,
            name: '관리자',
            role: 'ADMIN',
        },
    });
    const userA = await prisma.user.upsert({
        where: { email: 'chulsu@test.com' },
        update: {},
        create: {
            email: 'chulsu@test.com',
            password: hashedPassword,
            name: '김철수',
            role: 'USER',
            teamId: devTeam.id,
        },
    });
    const userB = await prisma.user.upsert({
        where: { email: 'jimin@test.com' },
        update: {},
        create: {
            email: 'jimin@test.com',
            password: hashedPassword,
            name: '박지민',
            role: 'USER',
            teamId: devTeam.id,
        },
    });
    console.log(`Upserted users: ${admin.name}, ${userA.name}, ${userB.name}`);
    // 5. 근태 기록 생성 (Attendance)
    const today = new Date();
    today.setHours(0, 0, 0, 0); // 날짜만 사용하기 위해 시간 초기화
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    // 어제 날짜 기록
    await prisma.attendance.upsert({
        where: { userId_date: { userId: userA.id, date: yesterday } },
        update: {},
        create: {
            userId: userA.id,
            date: yesterday,
            clockIn: new Date(yesterday.setHours(8, 50)), // 08:50
            clockOut: new Date(yesterday.setHours(18, 10)), // 18:10
        },
    });
    await prisma.attendance.upsert({
        where: { userId_date: { userId: userB.id, date: yesterday } },
        update: {},
        create: {
            userId: userB.id,
            date: yesterday,
            clockIn: new Date(yesterday.setHours(9, 15)), // 09:15
            clockOut: new Date(yesterday.setHours(18, 0)), // 18:00
        },
    });
    console.log('Upserted attendance records for yesterday.');
    // 오늘 날짜 기록
    await prisma.attendance.upsert({
        where: { userId_date: { userId: userA.id, date: today } },
        update: {},
        create: {
            userId: userA.id,
            date: today,
            clockIn: new Date(today.setHours(8, 55)), // 08:55
        },
    });
    console.log('Upserted attendance records for today.');
    console.log('Seeding finished.');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    // 데이터베이스 연결 종료
    await prisma.$disconnect();
});
