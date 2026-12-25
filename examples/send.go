package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"time"
)

func main() {
	body, _ := json.Marshal(map[string]string{
		"from":    os.Getenv("EMAIL_FROM"),
		"to":      os.Getenv("EMAIL_TO"),
		"subject": "Receipt for order 42",
		"text":    "We received your payment.",
	})
	req, _ := http.NewRequest("POST", os.Getenv("EMAIL_API")+"/v1/emails", bytes.NewReader(body))
	req.Header.Set("Authorization", "Bearer "+os.Getenv("EMAIL_KEY"))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Idempotency-Key", fmt.Sprintf("order-42-%d", time.Now().UnixNano()))
	res, err := (&http.Client{Timeout: 10 * time.Second}).Do(req)
	if err != nil {
		panic(err)
	}
	defer res.Body.Close()
	out, _ := io.ReadAll(res.Body)
	fmt.Println(res.StatusCode, string(out))
}
