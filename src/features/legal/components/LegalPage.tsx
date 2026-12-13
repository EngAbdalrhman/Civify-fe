"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";

const documents = {
  terms: {
    en: [
      ["Using Civify", "These terms apply when you use Civify’s CV tools and the optional Talent service. Use them lawfully. You can use the CV tools without joining Talent. Signing up, agreeing to these terms or uploading a CV does not authorize recruitment matching or employer access."],
      ["Your documents", "You retain your rights in your CV. Only submit information you are entitled to use. You authorize Civify to read and process the information needed to deliver the features you request, such as preparing a draft or suggesting skills. Review generated text for accuracy. Keep sensitive information, third-party details and contact information out of your Talent profile."],
      ["Optional recommendations", "If you separately opt in, Civify can create a searchable numerical representation of the approved professional details to recommend jobs. Use your current country of residence. If you move, stop matching and select your new country before restarting. Recommendations can be incomplete. They do not decide hiring or guarantee a job."],
      ["Employer visibility", "A second choice lets verified organizations hiring in the same country view your reviewed professional profile, shortlist you and invite you. They do not receive your original CV. Accepting a particular invitation separately releases your account email for that role. You can stop sharing the email, hide your profile or stop matching at any time."],
      ["Employer responsibilities", "Provide accurate organization and hiring-country information. Access must be limited to authorized personnel hiring in that country. Use information only to assess the advertised role with human review. Do not scrape, resell, republish, train models on, discriminate using, or try to identify candidates from limited profiles. Do not transfer candidate data to another country. Respect withdrawals immediately, stop contact and remove retained copies unless retention is legally required. We may suspend access for misuse."],
      ["Ownership and limits", "Civify and its licensors retain rights to the site design, software and original materials under the applicable licenses. To the extent permitted by law, services are provided as available without warranties of accuracy, suitability or availability. These terms do not limit mandatory legal rights."],
    ],
    ar: [
      ["استخدام سيفيفاي", "تسري هذه الشروط عند استخدام أدوات السيرة الذاتية وخدمة المواهب الاختيارية. استخدم الخدمات بصورة مشروعة. يمكنك استخدام أدوات السيرة دون الانضمام إلى خدمة المواهب. لا يمنح التسجيل أو قبول الشروط أو رفع السيرة إذنًا بالمطابقة للتوظيف أو بإطلاع جهات العمل على بياناتك."],
      ["مستنداتك", "تحتفظ بحقوقك في سيرتك الذاتية. لا تقدم إلا معلومات يحق لك استخدامها. تأذن لسيفيفاي بقراءة ومعالجة المعلومات اللازمة لتنفيذ ما تطلبه، مثل إعداد مسودة أو اقتراح مهارات. راجع دقة النصوص الناتجة. احذف المعلومات الحساسة وبيانات الغير وبيانات الاتصال من ملف المواهب."],
      ["التوصيات الاختيارية", "بموافقة مستقلة منك يمكن لسيفيفاي إنشاء تمثيل رقمي قابل للبحث من بياناتك المهنية المعتمدة لاقتراح وظائف. اختر بلد إقامتك الحالي. عند الانتقال أوقف المطابقة واختر البلد الجديد قبل إعادة التشغيل. قد تكون التوصيات ناقصة، ولا تحسم قرار التوظيف أو تضمن الحصول على عمل."],
      ["الظهور لجهات العمل", "يسمح اختيار ثانٍ للجهات الموثقة التي توظف في بلد إقامتك بعرض ملفك المهني الذي راجعته وإدراجك في قائمة مختصرة ودعوتك. لا تتلقى هذه الجهات ملف سيرتك الأصلي. قبول دعوة بعينها يتيح بريد حسابك لتلك الوظيفة. يمكنك إيقاف مشاركة البريد أو إخفاء الملف أو إيقاف المطابقة في أي وقت."],
      ["مسؤوليات جهات العمل", "قدّم بيانات صحيحة عن الجهة وبلد التوظيف. اقتصر في إتاحة البيانات على المخولين بالتوظيف في ذلك البلد واستخدمها فقط لتقييم الملاءمة للدور المعلن بمراجعة بشرية. يُحظر جمع البيانات آليًا أو بيعها أو إعادة نشرها أو تدريب النماذج عليها أو استخدامها للتمييز أو محاولة تحديد هوية المرشحين من الملفات المحدودة. يُحظر نقل بيانات المرشح إلى بلد آخر. عند سحب الموافقة أوقف التواصل فورًا واحذف النسخ المحتفظ بها إلا إذا أوجب القانون الاحتفاظ بها. يجوز لنا تعليق الوصول عند إساءة الاستخدام."],
      ["الملكية وحدود الخدمة", "تحتفظ سيفيفاي والجهات المانحة للتراخيص بحقوق التصميم والبرمجيات والمواد الأصلية وفق التراخيص المعمول بها. تُقدم الخدمات حسب توافرها ودون ضمان الدقة أو الملاءمة أو الاستمرارية في الحدود التي يسمح بها القانون. لا تنتقص هذه الشروط من الحقوق القانونية الإلزامية."],
    ],
  },
  policy: {
    en: [
      ["Information and purposes", "Civify processes account and contact details, CVs, service requests, support messages and technical records to provide the tools you request, administer accounts, prevent misuse and meet legal obligations. Depending on the purpose, we rely on providing the agreed service, applicable legal obligations, legitimate interests where permitted or your consent."],
      ["Preparing a private Talent profile", "You may type details, select a saved CV, ask us to read an earlier upload linked to your account or choose a recent PDF or DOCX. The recent-file preview extracts suggested skills without adding the file to your archive. Only the file you ask us to read is used for that preview. Approving a draft keeps it private. Existing CVs are not automatically enrolled."],
      ["Private job recommendations", "With your optional consent, we index your approved title, skills and previous roles using an AI model. We use a numerical representation of those details to compare them with jobs in your declared country of residence. You can receive recommendations without appearing to employers. Your nationality and precise location are not required."],
      ["Sharing and invitations", "Only with an additional opt-in can verified employers hiring in that country see the approved description, skill coverage and missing evidence, shortlist you and invite you. Matching uses skill overlap and semantic similarity. Missing evidence does not establish a lack of ability. Text you enter can identify you. Employers do not receive CV files through Talent. Accepting an invitation lets that organization see your account email for that job until you revoke access."],
      ["Recipients and safeguards", "Talent verification admins review company details. Their verification screen does not provide candidate CVs. Authorized staff and providers may process information as necessary for hosting, storage, support, security and requested tools. We may disclose information when legally required or in a protected business transfer. Country filtering limits hiring access. It does not establish where infrastructure processes data. No system is risk-free."],
      ["Your choices and retention", "In My CVs → Talent profile, stop email sharing for one invitation, hide from all employers while keeping private recommendations, or stop matching. Hiding removes invitations and contact access. Stopping matching also removes the active index. We retain private versions until Talent deletion or account removal, subject to legal obligations. Deleting Talent leaves your original Career CVs in place. Limited permission and withdrawal records may remain for accountability and legal claims. We cannot recall material someone already viewed."],
      ["Requests and complaints", "Use the contact page to request access, correction, restriction, erasure or review, to object to processing or to report misuse. Include your account email and the affected feature, without attaching your CV. You may complain to the Egyptian Personal Data Protection Center or another competent authority."],
    ],
    ar: [
      ["البيانات وأغراض استخدامها", "تعالج سيفيفاي بيانات الحساب والاتصال والسير الذاتية وطلبات الخدمات ورسائل الدعم والسجلات التقنية لتوفير الأدوات المطلوبة وإدارة الحسابات ومنع إساءة الاستخدام والوفاء بالالتزامات القانونية. بحسب الغرض نستند إلى تنفيذ الخدمة المتفق عليها أو الالتزام القانوني أو المصلحة المشروعة حيث يسمح القانون أو موافقتك."],
      ["إعداد ملف مهني خاص", "يمكنك إدخال البيانات يدويًا أو اختيار سيرة محفوظة أو طلب قراءة ملف سابق مرتبط بحسابك أو اختيار ملف PDF أو DOCX حديث. تستخرج معاينة الملف الحديث اقتراحات للمهارات دون إضافة الملف إلى أرشيفك. نستخدم للمعاينة الملف الذي تطلب قراءته فقط. تظل المسودة خاصة بعد اعتمادها، ولا تُدرج السير السابقة تلقائيًا في الخدمة."],
      ["توصيات وظائف خاصة", "بموافقتك الاختيارية نفهرس مسماك الوظيفي ومهاراتك وأدوارك السابقة المعتمدة باستخدام نموذج ذكاء اصطناعي. نقارن تمثيلًا رقميًا لهذه التفاصيل بالوظائف في بلد الإقامة الذي حددته. يمكنك تلقي توصيات دون الظهور لجهات العمل. لا نطلب جنسيتك أو موقعك الدقيق."],
      ["المشاركة والدعوات", "بموافقة إضافية فقط، يمكن لجهات العمل الموثقة التي توظف في بلد إقامتك عرض الوصف المعتمد وتغطية المهارات وما ينقصه دليل وإدراجك بقائمة مختصرة ودعوتك. تعتمد المطابقة على المهارات المشتركة والتشابه الدلالي. غياب الدليل لا يعني غياب القدرة. قد تكشف النصوص التي تكتبها عن هويتك. لا تتلقى جهات العمل ملفات السيرة عبر خدمة المواهب. قبول الدعوة يتيح للجهة بريد حسابك لتلك الوظيفة حتى تسحب الإذن."],
      ["المستلمون والحماية", "يراجع مسؤولو التحقق بيانات الشركات ولا تتيح لهم شاشة التحقق سير المرشحين. قد يعالج الموظفون المخولون ومقدمو الخدمات البيانات بقدر الحاجة للاستضافة والتخزين والدعم والأمن والأدوات المطلوبة. قد نفصح عن البيانات لالتزام قانوني أو عند نقل النشاط بضمانات. يقيد شرط البلد الوصول للتوظيف ولا يحدد مكان معالجة البيانات في البنية التقنية. لا يوجد نظام خالٍ من المخاطر."],
      ["خياراتك والاحتفاظ بالبيانات", "من صفحة السير الذاتية افتح الملف المهني لإيقاف مشاركة البريد لدعوة محددة، أو إخفاء الملف عن جميع جهات العمل مع استمرار التوصيات الخاصة، أو إيقاف المطابقة. يحذف الإخفاء الدعوات وأذونات التواصل ويزيل إيقاف المطابقة الفهرس النشط أيضًا. نحتفظ بالنسخ الخاصة حتى حذف ملف المواهب أو إزالة الحساب مع مراعاة الالتزامات القانونية. لا يمس حذف ملف المواهب سيرك الأصلية. قد تبقى سجلات محدودة للموافقات وسحبها للمساءلة والمطالبات القانونية. لا يمكننا استرجاع ما سبق الاطلاع عليه."],
      ["الطلبات والشكاوى", "استخدم صفحة التواصل لطلب الاطلاع أو التصحيح أو التقييد أو المحو أو المراجعة أو للاعتراض على المعالجة أو الإبلاغ عن إساءة استخدام. اذكر بريد حسابك والخدمة المعنية دون إرفاق سيرتك. يمكنك تقديم شكوى إلى مركز حماية البيانات الشخصية المصري أو الجهة المختصة."],
    ],
  },
};

export default function LegalPage({ kind }: { kind: "terms" | "policy" }) {
  const ar = useLocale() === "ar";
  const t = useTranslations(kind);
  const controller = process.env.NEXT_PUBLIC_PRIVACY_CONTROLLER || "Civify";
  const dpo = process.env.NEXT_PUBLIC_PRIVACY_DPO_EMAIL;
  const transfers = ar ? process.env.NEXT_PUBLIC_PRIVACY_TRANSFERS_AR : process.env.NEXT_PUBLIC_PRIVACY_TRANSFERS_EN;
  return <article className="mx-auto max-w-3xl space-y-7 px-5 py-16 leading-7">
    <header><h1 className="mb-3 text-3xl font-bold">{t("title")}</h1>
      <p className="text-muted-foreground">{t("lastUpdated", {date: ar ? "13 ديسمبر 2026" : "13 December 2026"})}</p>
      <p>{controller} · <Link className="underline" href="/contact">{ar ? "تواصل معنا" : "Contact us"}</Link></p>
      {dpo && <p>{ar ? "مسؤول حماية البيانات" : "Data protection officer"} · <a href={"mailto:"+dpo}>{dpo}</a></p>}
    </header>
    {documents[kind][ar ? "ar" : "en"].map(([heading, body]) => <section key={heading}>
      <h2 className="mb-2 text-xl font-semibold">{heading}</h2><p>{body}</p>
    </section>)}
    {kind === "policy" && transfers && <section><h2 className="text-xl font-semibold">
      {ar ? "نقل البيانات عبر الحدود" : "International transfers"}</h2><p>{transfers}</p></section>}
    <Link className="inline-block text-primary underline" href={kind === "terms" ? "/policy" : "/terms"}>
      {kind === "terms" ? (ar ? "سياسة الخصوصية" : "Privacy policy") : (ar ? "الشروط والأحكام" : "Terms and conditions")}
    </Link>
  </article>;
}
