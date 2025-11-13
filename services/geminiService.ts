

import { GoogleGenAI, Modality, Type } from "@google/genai";
import type { GenerateStoryParams, RewriteStoryParams, ExtendStoryParams, InspirationType, GenerateArticleParams, RewriteArticleParams, DramaticEffects, Character, Headline, WorldBookData, LoreItem } from '../types';
import { HYPER_DRAMA_STYLE, DRAMATIC_EFFECTS_OPTIONS } from "../constants";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set.");
}

export const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const undetectableAiInstruction = `
اكتب بأسلوب إنساني مبدع للغاية. يجب أن يكون النص الناتج غير قابل للتمييز عن عمل كاتب بشري محترف وأن ينجح في جميع اختبارات الكشف عن الذكاء الاصطناعي.
لتحقيق ذلك, اتبع هذه القواعد بدقة:
1.  **تنوع الجمل:** استخدم مزيجًا من الجمل الطويلة والمعقدة والجمل القصيرة والمؤثرة. تجنب البدء بنفس الطريقة في كل فقرة. تجنب التكرار الرتيب في بنية الجمل.
2.  **لغة غنية ومبتكرة:** استخدم مفردات واسعة واستعارات مبتكرة وغير متوقعة وصورًا بلاغية عميقة. تجنب الكليشيهات والتعبيرات الشائعة في كتابات الذكاء الاصطناعي (مثل "في عالم" أو "في قلب").
3.  **عمق عاطفي وأصالة:** أضف طبقات من العمق العاطفي للشخصيات والأحداث. أظهر ولا تخبر. اجعل المشاعر حقيقية ومعقدة.
4.  **صوت فريد وشخصي:** اكتب بصوت فريد وشخصي, وليس بأسلوب عام ومحايد. أضف لمسة من عدم القدرة على التنبؤ والغرابة التي تميز الكتابة البشرية.
5.  **الإيقاع والتدفق:** انتبه إلى إيقاع النص وتدفقه. اقرأه بصوت عالٍ للتأكد من أنه يبدو طبيعيًا وجذابًا.
`;

const getDramaticEffectsInstructions = (effects: Partial<DramaticEffects>): string => {
    if (!effects || Object.keys(effects).length === 0) {
        return '';
    }

    const instructions: string[] = [];
    DRAMATIC_EFFECTS_OPTIONS.forEach(category => {
        category.sections.forEach(section => {
            section.options.forEach(option => {
                if (effects[option.key as keyof DramaticEffects]) {
                    instructions.push(option.promptInstruction);
                }
            });
        });
    });

    if (instructions.length > 0) {
        return `
    **المؤثرات الدرامية الخاصة المطلوبة:**
    ${instructions.join('\n')}
    `;
    }
    return '';
};

const getWorldBookContext = (worldBook: WorldBookData): string => {
    if (!worldBook || (worldBook.characters.length === 0 && worldBook.places.length === 0 && worldBook.items.length === 0)) {
        return '';
    }
    
    const formatItems = (title: string, items: LoreItem[]) => {
        if (items.length === 0) return '';
        return `**${title}:**\n${items.map(item => `- **${item.name}:** ${item.description}`).join('\n')}`;
    };

    const context = [
        formatItems('شخصيات العالم', worldBook.characters),
        formatItems('أماكن العالم', worldBook.places),
        formatItems('عناصر العالم', worldBook.items)
    ].filter(Boolean).join('\n\n');

    return `
    **سياق من "سِجِل العوالم" الخاص بالمستخدم (استخدمه للإلهام والحفاظ على الاتساق):**
    ${context}
    `;
};

export const getGenerateStoryPrompt = ({ prompt, genre, style, length, worldBook, dramaticEffects }: GenerateStoryParams) => {
  const dramaticInstructions = getDramaticEffectsInstructions(dramaticEffects || {});
  const worldBookContext = getWorldBookContext(worldBook);
  
  return {
    contents: `
    أنت كاتب محترف ومؤلف قصص خيالية باللغة العربية.
    ${undetectableAiInstruction}
    
    مهمتك هي كتابة قصة قصيرة أو بداية فصل في كتاب بناءً على التفاصيل التالية.
    يجب أن يكون النص غنيًا بالتفاصيل ومكتوبًا بلغة عربية فصيحة وجذابة.
    قم أيضًا بابتكار عنوان إبداعي للقصة.

    **تفاصيل الطلب:**
    - **نوع القصة (Genre):** ${genre}
    - **أسلوب الكتابة (Style):** ${style}
    - **الطول المطلوب:** ${length.value}
    - **الفكرة الأساسية (Prompt):** ${prompt}
    ${dramaticInstructions}
    ${worldBookContext}

    يجب أن يكون ردك بتنسيق JSON فقط، بدون أي نص إضافي.
  `,
    config: {
        responseMimeType: 'application/json',
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING, description: "العنوان الإبداعي للقصة." },
                content: { type: Type.STRING, description: "المحتوى الكامل للقصة." },
            },
            required: ["title", "content"],
        },
    }
  };
};

export const getRewriteStoryPrompt = ({ originalStory, rewriteStyle, length }: RewriteStoryParams): string => {
  const baseInstruction = `أنت محرر أدبي خبير باللغة العربية. ${undetectableAiInstruction} مهمتك هي إعادة صياغة القصة التالية بناءً على الأسلوب المطلوب.`;

  let styleInstruction = '';
  switch (rewriteStyle) {
      case 'تبسيط النص (لغة أسهل)':
          styleInstruction = 'أعد كتابة القصة بلغة عربية بسيطة وواضحة، مناسبة لجمهور أوسع. تجنب الكلمات المعقدة والجمل الطويلة.';
          break;
      case 'جعله أكثر وصفاً وتفصيلاً':
          styleInstruction = 'أعد كتابة القصة مع إضافة المزيد من التفاصيل الحسية والوصفية للمشاهد، الشخصيات، والمشاعر. اجعل العالم ينبض بالحياة.';
          break;
      case 'تحويله إلى أسلوب فكاهي':
          styleInstruction = 'أعد كتابة القصة بأسلوب كوميدي وساخر. أضف مواقف مضحكة وحوارات طريفة.';
          break;
      case HYPER_DRAMA_STYLE:
           return `
    أنت كاتب أدبي متخصص في الدراما العميقة باللغة العربية. ${undetectableAiInstruction} مهمتك هي تحويل القصة التالية إلى عمل أدبي درامي فائق التأثير، مع الالتزام الصارم بالطول المطلوب.

    **القصة الأصلية:**
    ---
    ${originalStory}
    ---

    **التعليمات الصارمة:**
    1.  **تصعيد الدراما:** يجب أن تعمق الصراعات، وتضخم المشاعر، وتضيف توترًا وتشويقًا في كل مشهد. حول اللحظات العادية إلى لحظات مصيرية.
    2.  **لغة أدبية فائقة:** استخدم أقوى الصور البلاغية، الاستعارات المعقدة، والوصف الحسي العميق الذي يغمر القارئ في عالم القصة.
    3.  **الطول:** يجب أن يكون النص الناتج ${length}. هذا شرط أساسي.

    يجب أن يكون ردك هو القصة المُعاد صياغتها فقط.`;
      default:
          styleInstruction = `أعد كتابة القصة بالأسلوب التالي: "${rewriteStyle}".`;
  }

  return `
    ${baseInstruction}

    **الأسلوب المطلوب:** ${styleInstruction}

    **القصة الأصلية:**
    ---
    ${originalStory}
    ---

    يجب أن يكون ردك هو القصة المُعاد صياغتها بالكامل فقط.
  `;
};

export const getExtendStoryPrompt = ({ storyToContinue, continuationStyle, continuationLength }: ExtendStoryParams): string => {
    return `
    أنت مؤلف قصص موهوب باللغة العربية. ${undetectableAiInstruction} مهمتك هي إكمال القصة التالية بناءً على الأسلوب والطول المطلوبين.

    **بداية القصة:**
    ---
    ${storyToContinue}
    ---

    **التعليمات:**
    - **أسلوب الإكمال:** ${continuationStyle}
    - **طول التكملة:** ${continuationLength}

    أكمل القصة بسلاسة مع الحفاظ على روح النص الأصلي. يجب أن يكون ردك هو التكملة فقط، دون تكرار بداية القصة.
    `;
};

export const getGenerateArticlePrompt = ({ topic, tone, length }: GenerateArticleParams) => {
    return {
      contents: `
        أنت كاتب وخبير متخصص في كتابة المقالات باللغة العربية. ${undetectableAiInstruction}
        مهمتك هي كتابة مقال متكامل، منظم، وغني بالمعلومات حول الموضوع المحدد، وابتكار عنوان جذاب له.

        **تفاصيل الطلب:**
        - **موضوع المقال:** ${topic}
        - **أسلوب الكتابة (Tone):** ${tone}
        - **الطول المطلوب:** ${length}

        **تعليمات:**
        1.  **الهيكل:** يجب أن يحتوي المقال على مقدمة واضحة، وفقرات أساسية متسلسلة منطقياً، وخاتمة تلخص النقاط الرئيسية.
        2.  **المحتوى:** قدم معلومات دقيقة ومنطقية. استخدم لغة عربية فصيحة ومناسبة للأسلوب المطلوب.
        3.  **التنسيق:** يمكنك استخدام عناوين فرعية إذا كان ذلك مناسبًا لتنظيم المحتوى.

        يجب أن يكون ردك بتنسيق JSON فقط، بدون أي نص إضافي.
      `,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING, description: "العنوان الجذاب للمقال." },
                content: { type: Type.STRING, description: "المحتوى الكامل للمقال." },
            },
            required: ["title", "content"],
        },
      }
    };
};

export const getRewriteArticlePrompt = ({ originalArticle, rewriteStyle }: RewriteArticleParams): string => {
    return `
      أنت محرر محترف وخبير في تحسين المحتوى باللغة العربية. ${undetectableAiInstruction}
      مهمتك هي إعادة صياغة المقال التالي وفقًا للأسلوب المطلوب.

      **المقال الأصلي:**
      ---
      ${originalArticle}
      ---

      **التعليمات:**
      - **أسلوب إعادة الصياغة:** ${rewriteStyle}.
      - حافظ على الفكرة الأساسية والمعلومات الهامة في المقال الأصلي.

      يجب أن يكون ردك هو المقال المُعاد صياغته بالكامل فقط.
    `;
};


export const getStoryEvaluationPrompt = (story: string): string => {
  return `
    أنت ناقد أدبي صارم ومحترف. مهمتك هي تقديم نقد بنّاء ومفصل للقصة القصيرة التالية المكتوبة باللغة العربية.
    لا تكن لطيفًا جدًا، كن صريحًا وقدم ملاحظات حقيقية تساعد الكاتب على التطور.

    **القصة:**
    ---
    ${story}
    ---

    **المطلوب:**
    قدم نقدك في فقرة أو فقرتين. ركز على الجوانب التالية:
    1.  **الحبكة:** هل هي متماسكة؟ هل هناك تشويق؟
    2.  **الشخصيات:** هل هي مقنعة ولها دوافع واضحة؟
    3.  **الأسلوب واللغة:** ما مدى قوة اللغة والصور البلاغية؟
    4.  **الأثر العام:** ما هو شعورك بعد قراءة القصة؟ وما هي النصيحة الأهم التي تقدمها للكاتب؟

    يجب أن يكون ردك هو نص النقد فقط.
  `;
};

export const getInspirationPrompt = ({ story, requestType }: { story: string; requestType: InspirationType }): string => {
    let request: string;
    switch (requestType) {
        case 'plotTwist':
            request = "اقترح تطورًا مفاجئًا أو غير متوقع في الحبكة يغير مسار القصة تمامًا.";
            break;
        case 'character':
            request = "صف شخصية جديدة مثيرة للاهتمام يمكن إضافتها إلى القصة. صف مظهرها، شخصيتها، ودورها المحتمل.";
            break;
        case 'setting':
            request = "صف مكانًا جديدًا أو مشهدًا غنيًا بالتفاصيل يمكن أن تجري فيه الأحداث التالية.";
            break;
        case 'dialogue':
            request = "اكتب حوارًا قصيرًا ومؤثرًا بين شخصيتين (يمكنك افتراض شخصيات إذا لم تكن واضحة) يكشف عن صراع أو سر.";
            break;
        case 'name':
            request = "اقترح قائمة من 5 أسماء إبداعية وفريدة (لشخصيات أو أماكن) تتناسب مع أجواء القصة.";
            break;
    }

    return `
    أنت مساعد إبداعي متخصص في إلهام الكتّاب. بالنظر إلى القصة التالية، قم بتلبية الطلب المحدد.

    **القصة الحالية:**
    ---
    ${story}
    ---

    **طلب الإلهام:**
    ${request}

    قدم ردًا موجزًا ومباشرًا.
    `;
};


export const getStoryRatingPrompt = (story: string) => {
    return {
        contents: `
            أنت ناقد أدبي تحليلي. قم بتقييم القصة التالية بدقة وموضوعية.
            يجب أن يكون ردك بتنسيق JSON فقط، بدون أي نص إضافي.
            قيم كل معيار من 1 إلى 10.
            اكتب مبررًا موجزًا باللغة العربية يلخص تقييمك العام.

            القصة:
            ---
            ${story}
            ---
        `,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    plot: { type: Type.INTEGER, description: "تقييم الحبكة من 1 إلى 10" },
                    character: { type: Type.INTEGER, description: "تقييم تطور الشخصيات من 1 إلى 10" },
                    originality: { type: Type.INTEGER, description: "تقييم أصالة الفكرة من 1 إلى 10" },
                    style: { type: Type.INTEGER, description: "تقييم أسلوب الكتابة واللغة من 1 إلى 10" },
                    justification: { type: Type.STRING, description: "مبرر موجز للتقييم باللغة العربية" },
                },
                required: ["plot", "character", "originality", "style", "justification"],
            },
        },
    };
};

export const getTranslateStoryPrompt = ({ story, language }: { story: string, language: 'en' | 'ja' }): string => {
    const langName = language === 'en' ? 'English' : 'Japanese';
    return `
    Translate the following Arabic story into ${langName}.
    Provide only the translated text as your response.

    Story:
    ---
    ${story}
    ---
    `;
};

export const getImageGenerationContents = (story: string) => {
  const visualPrompt = `
    أنشئ صورة فنية تمثل جوهر القصة العربية التالية.
    ركز على المشاعر والأجواء العامة. يجب أن تكون الصورة بأسلوب رسم زيتي درامي أو فن رقمي خيالي.
    ملخص القصة:
    ${story.substring(0, 500)}...
  `;
  return {
    contents: {
      parts: [{ text: visualPrompt }],
    },
    config: {
      responseModalities: [Modality.IMAGE],
    },
  };
};

export const getProofreadPrompt = (text: string): string => {
  return `
    أنت مدقق لغوي خبير باللغة العربية.
    ${undetectableAiInstruction}
    مهمتك هي تصحيح الأخطاء الإملائية والنحوية في النص التالي بدقة شديدة.
    **القواعد:**
    1.  **التصحيح فقط:** صحح الأخطاء الإملائية والنحوية وعلامات الترقيم فقط.
    2.  **الحفاظ على الأصل:** لا تغير أسلوب النص أو كلماته أو معنى الجمل. حافظ على الصوت الإنساني الفريد للنص.
    3.  **الإخراج:** يجب أن يكون ردك هو النص المصحح فقط، بدون أي مقدمات أو تعليقات.

    **النص للمراجعة:**
    ---
    ${text}
    ---
  `;
};

export const getCharacterAnalysisPrompt = (story: string) => {
    return {
        contents: `
        أنت محلل أدبي متخصص في تحليل الشخصيات. قم بتحليل القصة التالية واستخرج قائمة بالشخصيات الرئيسية والثانوية.
        لكل شخصية، حدد اسمها، ودورها في القصة، وعمرها التقريبي، وقدم وصفًا موجزًا لشخصيتها أو دوافعها الرئيسية.
        إذا لم يتم ذكر العمر، قدره بناءً على سياق القصة.
        يجب أن يكون ردك بتنسيق JSON فقط، بدون أي نص إضافي.

        القصة:
        ---
        ${story}
        ---
        `,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.ARRAY,
                description: "قائمة بشخصيات القصة.",
                items: {
                    type: Type.OBJECT,
                    properties: {
                        name: { type: Type.STRING, description: "اسم الشخصية." },
                        role: { type: Type.STRING, description: "دور الشخصية في القصة (مثال: البطل، الخصم)." },
                        age: { type: Type.STRING, description: "العمر التقريبي للشخصية." },
                        description: { type: Type.STRING, description: "وصف موجز للشخصية ودوافعها." },
                    },
                    required: ["name", "role", "age", "description"],
                },
            },
        },
    };
};

export const getHeadlinesAnalysisPrompt = (article: string) => {
    return {
        contents: `
        أنت محرر خبير في تحليل المحتوى. قم بتحليل المقال التالي واستخرج العناوين الرئيسية أو النقاط الأساسية.
        لكل نقطة، قدم العنوان الرئيسي وملخصًا موجزًا جدًا له.
        يجب أن يكون ردك بتنسيق JSON فقط، بدون أي نص إضافي.

        المقال:
        ---
        ${article}
        ---
        `,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.ARRAY,
                description: "قائمة بالنقاط الرئيسية في المقال.",
                items: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING, description: "العنوان الرئيسي للنقطة." },
                        summary: { type: Type.STRING, description: "ملخص موجز للنقطة الرئيسية." },
                    },
                    required: ["title", "summary"],
                },
            },
        },
    };
};

export const getTitleSuggestionsPrompt = (storyContent: string) => {
    return {
        contents: `
        أنت خبير في ابتكار عناوين إبداعية وجذابة. بناءً على محتوى القصة التالي، اقترح 5 عناوين بديلة.
        يجب أن تكون العناوين قصيرة، مثيرة للفضول، وتعكس جوهر القصة.
        
        محتوى القصة (مقتطف):
        ---
        ${storyContent.substring(0, 1000)}...
        ---
        
        يجب أن يكون ردك بتنسيق JSON فقط.
        `,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    titles: { 
                        type: Type.ARRAY,
                        description: "قائمة من 5 عناوين مقترحة.",
                        items: { type: Type.STRING }
                    },
                },
                required: ["titles"],
            },
        }
    };
};

export const getLoreDetailPrompt = (itemName: string, itemType: 'character' | 'place' | 'item') => {
    let typeDescription = '';
    switch(itemType) {
        case 'character':
            typeDescription = 'اكتب خلفية درامية موجزة لهذه الشخصية، صف دوافعها، ومظهرها، وأهم سماتها.';
            break;
        case 'place':
            typeDescription = 'صف هذا المكان بتفاصيل حسية. ما تاريخه؟ ما هي أهم معالمه؟ ما الأجواء السائدة فيه؟';
            break;
        case 'item':
            typeDescription = 'صف هذا العنصر. ما هو تاريخه؟ ما هي قدراته أو أهميته؟ كيف يبدو؟';
            break;
    }

    return `
        أنت مؤلف متخصص في بناء العوالم الخيالية.
        ${undetectableAiInstruction}
        لديك اسم عنصر من عالم خيالي. مهمتك هي إثراء هذا العنصر بتفاصيل إبداعية.

        **اسم العنصر:** ${itemName}
        **نوع العنصر:** ${itemType}
        **المطلوب:** ${typeDescription}
        
        اكتب وصفًا غنيًا وموجزًا (حوالي 2-4 جمل). يجب أن يكون ردك هو نص الوصف فقط.
    `;
};