import java.util.List;

/* A ticket { with ( unbalanced ) brackets in a comment */
@SuppressWarnings("unused")
public class Ticket {
    private final String event; // seat ) is not a bracket here
    private int seat = 0x1F + 1_000;
    private static final String NOTE = """
        Text block with ( and { inside
        """;

    Ticket(String event, int seat) {
        this.event = event;
        this.seat = seat;
    }

    Ticket(String event) {
        this(event, 0);
    }

    char brace() { return '}'; }

    List<String> names() { return List.of("a(b", "c]"); }
}
