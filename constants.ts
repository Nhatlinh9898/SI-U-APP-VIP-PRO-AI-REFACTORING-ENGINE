export const SUPPORTED_LANGUAGES = [
  "TypeScript", "JavaScript", "Python", "Java", "C#", "PHP", "Go", "Rust", "Swift", "Kotlin"
];

export const FRAMEWORKS = [
  "Không thay đổi", "React", "Next.js", "Vue.js", "Angular", "NestJS", "Express", "FastAPI", "Django", "Flask", "Spring Boot", ".NET Core", "Laravel"
];

export const REFACTOR_GOALS = [
  "Tối ưu hóa hiệu suất (Performance)",
  "Chuyển đổi Framework (Migration)",
  "Clean Code & Chuẩn hóa (Standardization)",
  "Gỡ lỗi & Vá bảo mật (Debug & Security)",
  "Tái cấu trúc kiến trúc (Re-architecture)",
  "Thêm chú thích & Tài liệu (Documentation)"
];

export const NAMING_CONVENTIONS = [
  "Giữ nguyên bản gốc",
  "camelCase (myVariable)",
  "snake_case (my_variable)",
  "PascalCase (MyVariable)",
  "kebab-case (my-variable)"
];

export const ARCHITECTURES = [
  "Giữ nguyên",
  "Monolithic",
  "Microservices",
  "Serverless",
  "Clean Architecture (Onion/Hexagonal)",
  "MVC (Model-View-Controller)",
  "MVVM (Model-View-ViewModel)"
];

export const SAMPLE_CODE_PYTHON = `def calculate_area(r):
    pi = 3.14
    return pi * r * r

def main():
    r = 5
    print("Area:", calculate_area(r))

if __name__ == "__main__":
    main()`;

export const SAMPLE_CODE_TS = `function getUser(id) {
  // fetch user from db
  return { id: id, name: "User" + id };
}

const user = getUser(123);
console.log(user);`;
