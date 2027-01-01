import type en from "../../messages/en.json";
import type th from "../../messages/th.json";

// compile ผ่านก็ต่อเมื่อ Source assign ให้ Target ได้
type AssertAssignable<Target, Source extends Target> = Source;

// en ขาด key ที่ th มี → บรรทัดนี้ error
export type EnHasAllThKeys = AssertAssignable<typeof th, typeof en>;

// en มี key เกินจาก th → บรรทัดนี้ error
export type EnHasNoExtraKeys = AssertAssignable<typeof en, typeof th>;
