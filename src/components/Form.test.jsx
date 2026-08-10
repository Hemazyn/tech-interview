import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import Form from "./Form"

const mockPush = jest.fn()

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}))

jest.mock("notiflix", () => ({
  Notify: { init: jest.fn(), failure: jest.fn(), success: jest.fn() },
}))

/** Opens a CustomSelect by its placeholder text and picks an option by label. */
const selectOption = async (user, triggerText, optionText) => {
  await user.click(screen.getByRole("button", { name: new RegExp(triggerText, "i") }))
  await user.click(await screen.findByRole("option", { name: new RegExp(optionText, "i") }))
}

const fillCompleteForm = async (user) => {
  await user.type(screen.getByPlaceholderText(/e\.g\., Frontend Developer/i), "Frontend Developer")
  await selectOption(user, "Choose your domain", "Software Engineering & Development")
  await selectOption(user, "Your level", "Junior")
  await selectOption(user, "Question type", "Technical")
  await user.click(screen.getByRole("button", { name: /^Easy$/i }))
}

describe("Form", () => {
  beforeEach(() => {
    mockPush.mockClear()
  })

  it("renders the configuration form", () => {
    render(<Form />)
    expect(screen.getByText("Configure Your Session")).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/e\.g\., Frontend Developer/i)).toBeInTheDocument()
  })

  it("disables submit until every required field is filled", () => {
    render(<Form />)
    const submit = screen.getByRole("button", { name: /complete all fields to continue/i })
    expect(submit).toBeDisabled()
  })

  it("keeps submit disabled after only some fields are filled", async () => {
    const user = userEvent.setup()
    render(<Form />)
    await user.type(screen.getByPlaceholderText(/e\.g\., Frontend Developer/i), "Frontend Developer")
    await selectOption(user, "Choose your domain", "Software Engineering & Development")
    expect(screen.getByRole("button", { name: /complete all fields to continue/i })).toBeDisabled()
  })

  it("navigates to /questions with encoded query params when completed", async () => {
    const user = userEvent.setup()
    render(<Form />)

    await fillCompleteForm(user)

    const submit = screen.getByRole("button", { name: /generate questions/i })
    await waitFor(() => expect(submit).toBeEnabled())

    await user.click(submit)

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith(
        "/questions?role=Frontend%20Developer&field=software%26development&experience=junior&category=technical&difficulty=easy&numQuestions=10"
      )
    })
  })
})
