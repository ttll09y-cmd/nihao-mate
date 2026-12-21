/**
 * 사진 속 중국어 글자 인식 (ADR 0012)
 * - tesseract.js 를 처음 쓸 때만 불러온다(lazy import) → 다른 화면 로딩에 영향 없음
 * - 인식 파일(엔진 + 간체 데이터 약 6MB)은 같은 사이트의 ocr/ 에서 받고, 서비스워커·IndexedDB 에 저장돼 다음부터는 다시 받지 않는다
 * - 사진은 기기 안에서만 처리하고 어디에도 보내지 않는다
 */
import type { Worker } from 'tesseract.js'

const READY_KEY = 'nihao-mate:ocr-ready'
/** 첫 다운로드 크기 안내용 (엔진 약 4MB + 간체 데이터 1.7MB) */
export const OCR_DOWNLOAD_MB = 6

export const ocrReady = (): boolean => {
  try {
    return localStorage.getItem(READY_KEY) === '1'
  } catch {
    return false
  }
}

const abs = (path: string) => new URL(`${import.meta.env.BASE_URL}ocr/${path}`, location.href).href

let workerPromise: Promise<Worker> | null = null
let onProgress: ((p: number, status: string) => void) | undefined

const STATUS_KO: Record<string, string> = {
  'loading tesseract core': '인식 엔진 불러오는 중',
  'initializing tesseract': '인식 엔진 준비 중',
  'loading language traineddata': '간체 글자 데이터 받는 중',
  'loading language traineddata (from cache)': '저장된 글자 데이터 불러오는 중',
  'initializing api': '준비 중',
  'recognizing text': '글자 읽는 중',
}

function getWorker(): Promise<Worker> {
  if (!workerPromise) {
    workerPromise = import('tesseract.js')
      .then(({ createWorker }) =>
        createWorker('chi_sim', 1, {
          workerPath: abs('worker.min.js'),
          corePath: abs('core'),
          langPath: abs('lang'),
          logger: (m) => onProgress?.(m.progress ?? 0, STATUS_KO[m.status] ?? '준비 중'),
        }),
      )
      .then((w) => {
        try {
          localStorage.setItem(READY_KEY, '1')
        } catch {
          /* 무시 */
        }
        return w
      })
      .catch((e) => {
        workerPromise = null
        throw e
      })
  }
  return workerPromise
}

/** 인식 결과 정리: 한자 사이 공백 제거, 빈 줄 정리 */
export function cleanOcrText(text: string): string {
  return text
    .split('\n')
    .map((line) => line.replace(/(?<=[\p{Script=Han}，。！？、：；“”（）])\s+(?=[\p{Script=Han}，。！？、：；“”（）])/gu, '').trim())
    .filter(Boolean)
    .join('\n')
}

/** 이미지(캔버스)에서 중국어 글자 읽기 */
export async function recognizeChinese(image: HTMLCanvasElement, progress?: (p: number, status: string) => void): Promise<string> {
  onProgress = progress
  const worker = await getWorker()
  const { data } = await worker.recognize(image)
  return cleanOcrText(data.text)
}
