import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useKeyboardShortcuts } from "./useKeyboardShortcuts"

const Probe = ({ shortcuts }) => {
  useKeyboardShortcuts(shortcuts)
  return (
    <div>
      <input placeholder="text input" />
      <textarea placeholder="notes" />
    </div>
  )
}

describe("useKeyboardShortcuts", () => {
  it("calls the shortcut handler when its key is pressed", async () => {
    const user = userEvent.setup()
    const handler = jest.fn()

    render(<Probe shortcuts={{ "?": handler }} />)
    await user.keyboard("?")

    expect(handler).toHaveBeenCalledTimes(1)
  })

  it("ignores shortcuts while typing in an input field", async () => {
    const user = userEvent.setup()
    const handler = jest.fn()

    render(<Probe shortcuts={{ s: handler }} />)
    await user.type(screen.getByPlaceholderText("text input"), "some text")

    expect(handler).not.toHaveBeenCalled()
  })

  it("ignores shortcuts while typing in a textarea", async () => {
    const user = userEvent.setup()
    const handler = jest.fn()

    render(<Probe shortcuts={{ m: handler }} />)
    await user.type(screen.getByPlaceholderText("notes"), "jotting notes")

    expect(handler).not.toHaveBeenCalled()
  })

  it("removes the keydown listener on unmount", async () => {
    const user = userEvent.setup()
    const handler = jest.fn()

    const { unmount } = render(<Probe shortcuts={{ "?": handler }} />)
    unmount()
    await user.keyboard("?")

    expect(handler).not.toHaveBeenCalled()
  })
})
